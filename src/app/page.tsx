'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { 
  LogOut, 
  Plus, 
  Search, 
  Bell, 
  User, 
  Settings, 
  Trello, 
  LayoutDashboard,
  Menu,
  X,
  Star
} from 'lucide-react'
import { toast } from 'sonner'
import AuthGuard from '@/components/AuthGuard'
import BoardCard from '@/components/BoardCard'
import CreateBoardModal from '@/components/CreateBoardModal'
import { Board } from '@/types'
import EditBoardModal from '@/components/EditBoardModal'

export default function HomePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [boards, setBoards] = useState<Board[]>([])
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingBoard, setEditingBoard] = useState<Board | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  useEffect(() => {
    if (user) {
      const userBoards = JSON.parse(localStorage.getItem('boards') || '[]')
      const userSpecificBoards = userBoards.filter((board: Board) => board.userId === user.id)
      setBoards(userSpecificBoards)
      
      const favs = JSON.parse(localStorage.getItem('favorites') || '[]')
      setFavorites(favs)
    }
  }, [user])

  const handleLogout = () => {
    logout()
    toast.success('Logout realizado com sucesso')
  }

  const handleCreateBoard = (title: string, backgroundColor: string) => {
    const newBoard: Board = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      backgroundColor,
      userId: user!.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const existingBoards = JSON.parse(localStorage.getItem('boards') || '[]')
    const updatedBoards = [...existingBoards, newBoard]
    localStorage.setItem('boards', JSON.stringify(updatedBoards))
    
    setBoards(prev => [...prev, newBoard])
    setIsCreateModalOpen(false)
    toast.success('Quadro criado com sucesso!')
  }

  const handleEditBoard = (title: string, backgroundColor: string) => {
    if (!editingBoard) return

    const updatedBoard = {
      ...editingBoard,
      title,
      backgroundColor,
      updatedAt: new Date().toISOString()
    }

    const existingBoards = JSON.parse(localStorage.getItem('boards') || '[]')
    const updatedBoards = existingBoards.map((board: Board) =>
      board.id === editingBoard.id ? updatedBoard : board
    )
    
    localStorage.setItem('boards', JSON.stringify(updatedBoards))
    setBoards(prev => prev.map(board => board.id === editingBoard.id ? updatedBoard : board))
    setIsEditModalOpen(false)
    setEditingBoard(null)
    toast.success('Quadro atualizado com sucesso!')
  }

  const handleDeleteBoard = (boardId: string) => {
    const existingBoards = JSON.parse(localStorage.getItem('boards') || '[]')
    const updatedBoards = existingBoards.filter((board: Board) => board.id !== boardId)
    
    localStorage.setItem('boards', JSON.stringify(updatedBoards))
    setBoards(prev => prev.filter(board => board.id !== boardId))
    
    // Remover dos favoritos também
    const updatedFavorites = favorites.filter(id => id !== boardId)
    setFavorites(updatedFavorites)
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites))
    
    toast.success('Quadro excluído com sucesso!')
  }

  const toggleFavorite = (boardId: string) => {
    const newFavorites = favorites.includes(boardId)
      ? favorites.filter(id => id !== boardId)
      : [...favorites, boardId]
    
    setFavorites(newFavorites)
    localStorage.setItem('favorites', JSON.stringify(newFavorites))
    toast.success(favorites.includes(boardId) ? 'Removido dos favoritos' : 'Adicionado aos favoritos')
  }

  const filteredBoards = boards.filter(board => 
    board.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const favoriteBoards = filteredBoards.filter(board => favorites.includes(board.id))
  const otherBoards = filteredBoards.filter(board => !favorites.includes(board.id))

  const menuItems = [
    { 
      icon: <LayoutDashboard size={20} />, 
      label: 'Dashboard', 
      onClick: () => router.push('/dashboard'),
      color: 'text-blue-600'
    },
    { 
      icon: <Trello size={20} />, 
      label: 'Quadros', 
      onClick: () => setMobileMenuOpen(false), 
      active: true,
      color: 'text-green-600'
    },
    { 
      icon: <Settings size={20} />, 
      label: 'Configurações', 
      onClick: () => router.push('/settings'),
      color: 'text-purple-600'
    },
  ]

  return (
    <AuthGuard>
      <div className="flex h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 overflow-hidden">
        {(!mobileMenuOpen && !isDesktop) && (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="fixed top-4 left-4 z-50 p-3 bg-white rounded-xl shadow-lg lg:hidden"
          >
            <Menu size={24} className="text-gray-700" />
          </button>
        )}

        {(isDesktop && !mobileMenuOpen) && (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="fixed top-4 left-4 z-50 p-3 bg-white rounded-xl shadow-lg lg:flex hidden"
          >
            <Menu size={24} className="text-gray-700" />
          </button>
        )}

        <motion.div 
          initial={{ x: -280 }}
          animate={{ 
            x: mobileMenuOpen ? 0 : -280,
          }}
          className="fixed lg:relative lg:flex lg:flex-col bg-white/95 backdrop-blur-lg shadow-xl z-40 lg:z-10 w-80 lg:w-70 border-r border-gray-200/50 h-full"
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          style={{ 
            display: mobileMenuOpen || isDesktop ? 'flex' : 'none',
            flexDirection: 'column'
          }}
        >
          <div className="p-6 border-b border-gray-200/50 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Trello className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FlowBoard
              </span>
            </div>
            
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100/50"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item, index) => (
              <motion.button
                key={index}
                onClick={item.onClick}
                whileHover={{ x: 8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-200 ${
                  item.active 
                    ? 'bg-gradient-to-r text-purple-600 from-blue-50 to-indigo-50 shadow-md border border-blue-100' 
                    : 'text-gray-600 hover:bg-gray-50/50 hover:shadow-sm'
                }`}
              >
                <div className={`p-2 rounded-lg ${item.active ? 'bg-white shadow-sm' : 'bg-gray-50'}`}>
                  {item.icon}
                </div>
                <span className="font-medium">
                  {item.label}
                </span>
              </motion.button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200/50">
            <div className="flex items-center space-x-3 p-3 bg-white rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email}
                </p>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleLogout}
                className="p-2 text-gray-500 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                title="Sair"
              >
                <LogOut size={18} />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
          <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 p-4 lg:p-6 flex items-center justify-between">
            <div className="flex-1 max-w-2xl ml-12 lg:ml-0">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Pesquisar quadros..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-300 bg-white/50 shadow-sm text-gray-800 placeholder-gray-400 transition-all duration-200"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-3 ml-4 lg:ml-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-3 text-gray-600 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-colors"
              >
                <Bell size={20} />
              </motion.button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 lg:p-6">
            <div className="max-w-7xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 lg:mb-8 space-y-4 lg:space-y-0"
              >
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
                    Meus Quadros
                  </h1>
                  <p className="text-gray-600 text-sm lg:text-base">
                    Organize seus projetos e tarefas de forma visual
                  </p>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center space-x-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 lg:px-6 py-2 lg:py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-sm lg:text-base"
                >
                  <Plus size={18} />
                  <span className="font-semibold">Criar Quadro</span>
                </motion.button>
              </motion.div>

              {favoriteBoards.length > 0 && (
                <motion.section 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-8 lg:mb-12"
                >
                  <div className="flex items-center space-x-3 mb-4 lg:mb-6">
                    <Star className="w-5 lg:w-6 h-5 lg:h-6 text-yellow-500 fill-current" />
                    <h2 className="text-lg lg:text-xl font-semibold text-gray-800">Favoritos</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                    {favoriteBoards.map((board) => (
                      <BoardCard
                        key={board.id} 
                        board={board} 
                        onClick={() => router.push(`/board/${board.id}`)}
                        onFavorite={() => toggleFavorite(board.id)}
                        onEdit={(board) => {
                          setEditingBoard(board)
                          setIsEditModalOpen(true)
                        }}
                        onDelete={handleDeleteBoard}
                        isFavorite={true}
                      />
                    ))}
                  </div>
                </motion.section>
              )}

              {otherBoards.length > 0 ? (
                <motion.section 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <h2 className="text-lg lg:text-xl font-semibold text-gray-800 mb-4 lg:mb-6">Todos os Quadros</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                    {otherBoards.map((board) => (
                      <BoardCard
                        key={board.id} 
                        board={board} 
                        onClick={() => router.push(`/board/${board.id}`)}
                        onFavorite={() => toggleFavorite(board.id)}
                        onEdit={(board) => {
                          setEditingBoard(board)
                          setIsEditModalOpen(true)
                        }}
                        onDelete={handleDeleteBoard}
                        isFavorite={false}
                      />
                    ))}
                  </div>
                </motion.section>
              ) : filteredBoards.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 lg:py-16"
                >
                  <div className="w-24 lg:w-32 h-24 lg:h-32 mx-auto mb-6 lg:mb-8 bg-gradient-to-r from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center shadow-inner">
                    <Trello className="w-12 lg:w-16 h-12 lg:h-16 text-blue-400" />
                  </div>
                  <h3 className="text-xl lg:text-2xl font-semibold text-gray-800 mb-3 lg:mb-4">
                    {searchQuery ? 'Nenhum quadro encontrado' : 'Bem-vindo ao FlowBoard!'}
                  </h3>
                  <p className="text-gray-600 mb-6 lg:mb-8 max-w-md mx-auto text-sm lg:text-base">
                    {searchQuery ? 'Tente ajustar os termos da pesquisa' : 'Comece criando seu primeiro quadro para organizar suas tarefas'}
                  </p>
                  {!searchQuery && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsCreateModalOpen(true)}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 lg:px-8 py-3 lg:py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-semibold text-sm lg:text-base"
                    >
                      Criar Primeiro Quadro
                    </motion.button>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isCreateModalOpen && (
            <CreateBoardModal 
              onClose={() => setIsCreateModalOpen(false)}
              onCreate={handleCreateBoard}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isEditModalOpen && editingBoard && (
            <EditBoardModal 
              board={editingBoard}
              onClose={() => {
                setIsEditModalOpen(false)
                setEditingBoard(null)
              }}
              onSave={handleEditBoard}
            />
          )}
        </AnimatePresence>
      </div>
    </AuthGuard>
  )
}