'use client'

import { useState, useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  ArrowLeft,
  Plus,
  Star,
} from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import AuthGuard from '@/components/AuthGuard'
import { Board, Column, Card } from '@/types'
import { createPortal } from 'react-dom'
import SortableColumn from '@/components/SortableColumn'
import { toast } from 'sonner'

export default function BoardPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [columns, setColumns] = useState<Column[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeCard, setActiveCard] = useState<Card | null>(null)
  const [activeColumn, setActiveColumn] = useState<Column | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: isMobile ? 12 : 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    if (user && params.id) {
      loadBoardData()
      loadFavoriteStatus()
    }
  }, [user, params.id, router])

  const loadBoardData = () => {
    const boards = JSON.parse(localStorage.getItem('boards') || '[]')
    const currentBoard = boards.find((b: Board) => b.id === params.id && b.userId === user!.id)
    
    if (currentBoard) {
      setBoard(currentBoard)
      
      const allColumns = JSON.parse(localStorage.getItem('columns') || '[]')
      const boardColumns = allColumns
        .filter((col: Column) => col.boardId === params.id)
        .sort((a: Column, b: Column) => a.position - b.position)
      
      const allCards = JSON.parse(localStorage.getItem('cards') || '[]')
      const columnsWithCards = boardColumns.map((col: Column) => ({
        ...col,
        cards: allCards
          .filter((card: Card) => card.columnId === col.id)
          .sort((a: Card, b: Card) => a.position - b.position)
      }))
      
      setColumns(columnsWithCards)
    } else {
      router.push('/')
    }
    
    setIsLoading(false)
  }

  const loadFavoriteStatus = () => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    setIsFavorite(favorites.includes(params.id))
  }

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    let newFavorites
    
    if (isFavorite) {
      newFavorites = favorites.filter((id: string) => id !== params.id)
      toast.info('Quadro removido dos favoritos')
    } else {
      newFavorites = [...favorites, params.id]
      toast.success('Quadro adicionado aos favoritos')
    }
    
    localStorage.setItem('favorites', JSON.stringify(newFavorites))
    setIsFavorite(!isFavorite)
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    
    const card = findCard(active.id as string)
    if (card) {
      setActiveCard(card)
      return
    }
    
    const column = columns.find(col => col.id === active.id)
    if (column) {
      setActiveColumn(column)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    setActiveCard(null)
    setActiveColumn(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (active.data.current?.type === 'column' && over.data.current?.type === 'column') {
      const activeIndex = columns.findIndex(col => col.id === activeId)
      const overIndex = columns.findIndex(col => col.id === overId)

      if (activeIndex !== overIndex) {
        const newColumns = arrayMove(columns, activeIndex, overIndex)
          .map((col, index) => ({ ...col, position: index }))
        
        setColumns(newColumns)
        localStorage.setItem('columns', JSON.stringify(newColumns))
      }
      return
    }

    const activeCard = findCard(activeId)
    if (!activeCard) return

    const overColumn = findColumn(overId) || findCardColumn(overId)
    if (!overColumn) return

    const sourceColumn = findColumn(activeCard.columnId)
    if (!sourceColumn) return

    if (sourceColumn.id === overColumn.id) {
      const newCards = arrayMove(
        sourceColumn.cards,
        sourceColumn.cards.findIndex(card => card.id === activeId),
        over.data.current?.sortable?.index ?? 0
      ).map((card, index) => ({ ...card, position: index }))

      const updatedColumns = columns.map(col =>
        col.id === sourceColumn.id
          ? { ...col, cards: newCards }
          : col
      )

      setColumns(updatedColumns)
      updateCardsInStorage(updatedColumns)
    } else {
      const sourceCards = sourceColumn.cards.filter(card => card.id !== activeId)
      const targetCards = [...overColumn.cards]
      
      const newCard = {
        ...activeCard,
        columnId: overColumn.id,
        position: over.data.current?.sortable?.index ?? targetCards.length
      }

      targetCards.splice(newCard.position, 0, newCard)
      
      const updatedSourceCards = sourceCards.map((card, index) => ({
        ...card,
        position: index
      }))

      const updatedTargetCards = targetCards.map((card, index) => ({
        ...card,
        position: index
      }))

      const updatedColumns = columns.map(col => {
        if (col.id === sourceColumn.id) {
          return { ...col, cards: updatedSourceCards }
        } else if (col.id === overColumn.id) {
          return { ...col, cards: updatedTargetCards }
        }
        return col
      })

      setColumns(updatedColumns)
      updateCardsInStorage(updatedColumns)
    }
  }

  const findCard = (cardId: string): Card | undefined => {
    for (const column of columns) {
      const card = column.cards.find(c => c.id === cardId)
      if (card) return card
    }
    return undefined
  }

  const findColumn = (columnId: string): Column | undefined => {
    return columns.find(col => col.id === columnId)
  }

  const findCardColumn = (cardId: string): Column | undefined => {
    return columns.find(col => col.cards.some(card => card.id === cardId))
  }

  const updateCardsInStorage = (updatedColumns: Column[]) => {
    const allCards = updatedColumns.flatMap(col => col.cards)
    localStorage.setItem('cards', JSON.stringify(allCards))
  }

  const handleAddColumn = () => {
    if (columns.length >= 5) {
      toast.error('Limite máximo de 5 listas por quadro atingido!')
      return
    }

    if (!user || !board) return
    
    const newColumn: Column = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Nova Lista',
      boardId: board.id,
      userId: user.id,
      position: columns.length,
      cards: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const allColumns = JSON.parse(localStorage.getItem('columns') || '[]')
    const updatedColumns = [...allColumns, newColumn]
    localStorage.setItem('columns', JSON.stringify(updatedColumns))
    
    setColumns(prev => [...prev, newColumn])
    toast.success('Lista criada com sucesso!')
  }

  const handleDeleteColumn = (columnId: string) => {
    const updatedColumns = columns.filter(col => col.id !== columnId)
    setColumns(updatedColumns)
    
    const allColumns = JSON.parse(localStorage.getItem('columns') || '[]')
    const filteredColumns = allColumns.filter((col: Column) => col.id !== columnId)
    localStorage.setItem('columns', JSON.stringify(filteredColumns))
    
    const allCards = JSON.parse(localStorage.getItem('cards') || '[]')
    const filteredCards = allCards.filter((card: Card) => card.columnId !== columnId)
    localStorage.setItem('cards', JSON.stringify(filteredCards))
    
    toast.success('Lista excluída com sucesso!')
  }

  if (isLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Carregando quadro...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!board) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Quadro não encontrado</h2>
            <button 
              onClick={() => router.push('/')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Voltar para a página inicial
            </button>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
      <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed"
        style={{ 
          backgroundColor: board.backgroundColor,
          backgroundImage: board.backgroundImage ? `url(${board.backgroundImage})` : 'none'
        }}
      >
        <header className="bg-black/10 backdrop-blur-xl border-b border-white/10 p-4 sticky top-0 z-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-200 hover:scale-105"
                title="Voltar"
              >
                <ArrowLeft size={22} />
              </button>
              
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-white drop-shadow-lg">{board.title}</h1>
                <button
                  onClick={toggleFavorite}
                  className={`p-1 rounded-lg transition-all duration-200 hover:scale-110 ${
                    isFavorite 
                      ? 'text-yellow-400 hover:text-yellow-300' 
                      : 'text-white/60 hover:text-white'
                  }`}
                  title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                >
                  <Star size={20} fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-6 h-[calc(100vh-80px)] overflow-x-auto">
  <DndContext
    sensors={sensors}
    collisionDetection={closestCenter}
    onDragStart={handleDragStart}
    onDragEnd={handleDragEnd}
  >
    <SortableContext items={columns.map(col => col.id)} strategy={horizontalListSortingStrategy}>
        <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-4 h-140 overflow-y-auto md:overflow-x-auto pb-4">
          {columns.map((column) => (
            <SortableColumn
              key={column.id}
              column={column}
              onUpdateColumns={setColumns}
              onDeleteColumn={handleDeleteColumn}
            />
          ))}
        </div>
      </SortableContext>

           {createPortal(
              <DragOverlay>
                {activeCard && (
                  <div className="w-60 md:w-72 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-2xl border-2 border-primary-500">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white line-clamp-2">
                      {activeCard.title}
                    </h4>
                    {activeCard.description && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                        {activeCard.description}
                      </p>
                    )}
                  </div>
                )}
                {activeColumn && (
                  <div className="w-72 md:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-primary-500">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-t-xl">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        {activeColumn.title}
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {activeColumn.cards.length} cartões
                      </div>
                    </div>
                  </div>
                )}
              </DragOverlay>,
              document.body
            )}
          </DndContext>
          
          <button
          onClick={handleAddColumn}
          className=" w-full md:w-auto md:min-w-[280px] bg-white/20 hover:bg-white/30 backdrop-blur-lg border-2 border-dashed border-white/30 hover:border-white/50 rounded-xl p-4 text-white flex items-center justify-center md:justify-start space-x-3 transition-all duration-200 hover:scale-[1.02] group"
        >
          <Plus size={20} />
          <span className="font-medium">Adicionar outra lista</span>
        </button>
        </div>
      </div>
    </AuthGuard>
  )
}