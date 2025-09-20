'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { 
  LogOut, 
  User, 
  Settings, 
  Trello, 
  LayoutDashboard,
  Menu,
  X,
  Bell,
  Plus,
  TrendingUp,
  Users,
  FileText,
  Activity,
  MoreHorizontal
} from 'lucide-react'
import { toast } from 'sonner'
import AuthGuard from '@/components/AuthGuard'
import { Board } from '@/types'
import { cn } from '@/lib/utils'

const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-xl border bg-card text-card-foreground shadow-sm", className)} {...props} />
)

const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
)

const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("font-semibold leading-none tracking-tight", className)} {...props} />
)

const CardDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm text-muted-foreground", className)} {...props} />
)

const CardContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-6 pt-0", className)} {...props} />
)

const Badge = ({ variant = 'default', className, ...props }: { variant?: 'default' | 'secondary' | 'outline' } & React.HTMLAttributes<HTMLSpanElement>) => {
  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/80",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground"
  }
  
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}

const BarChart = ({ data, className }: { data: { name: string; value: number }[]; className?: string }) => {
  if (!data || data.length === 0) {
    return (
      <div className={cn("flex items-center justify-center h-40 text-gray-500", className)}>
        Nenhum dado disponível
      </div>
    )
  }
  
  const maxValue = Math.max(...data.map(item => item.value), 1) // Garante que não seja 0
  
  return (
    <div className={cn("flex items-end justify-between h-40 pt-4", className)}>
      {data.map((item, index) => (
        <div key={index} className="flex flex-col items-center flex-1 mx-1">
          <div 
            className="w-8 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-md transition-all duration-300 hover:from-blue-600 hover:to-blue-500"
            style={{ 
              height: `${(item.value / maxValue) * 100}%`, 
              minHeight: '4px' 
            }}
          />
          <span className="text-xs mt-2 text-gray-500">{item.name}</span>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [boards, setBoards] = useState<Board[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  const [recentActivity, setRecentActivity] = useState<any[]>([])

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
      
      loadRecentActivity()
    }
  }, [user])

  const loadRecentActivity = () => {
    const activities = [
      { id: 1, type: 'created', target: 'Quadro de Marketing', time: '2 horas atrás', user: user?.name },
      { id: 2, type: 'updated', target: 'Projeto Alpha', time: '5 horas atrás', user: user?.name },
      { id: 3, type: 'completed', target: 'Tarefa: Revisão de Design', time: '1 dia atrás', user: user?.name },
      { id: 4, type: 'commented', target: 'Quadro de Desenvolvimento', time: '2 dias atrás', user: user?.name },
    ]
    setRecentActivity(activities)
  }

  const handleLogout = () => {
    logout()
    toast.success('Logout realizado com sucesso')
  }

  const boardStats = {
    total: boards.length,
    favorites: favorites.length,
    recent: boards.filter(board => {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      return new Date(board.createdAt) > sevenDaysAgo
    }).length
  }

  const weeklyActivity = [
    { name: 'Seg', value: 12 },
    { name: 'Ter', value: 19 },
    { name: 'Qua', value: 8 },
    { name: 'Qui', value: 15 },
    { name: 'Sex', value: 22 },
    { name: 'Sáb', value: 5 },
    { name: 'Dom', value: 10 }
  ]

  const menuItems = [
    { 
      icon: <LayoutDashboard size={20} />, 
      label: 'Dashboard', 
      onClick: () => router.push('/dashboard'),
      active: true,
      color: 'text-blue-600'
    },
    { 
      icon: <Trello size={20} />, 
      label: 'Quadros', 
      onClick: () => router.push('/'), 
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
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-600 text-sm lg:text-base mt-1">
                Visão geral dos seus quadros e atividades
              </p>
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
                <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-sm">
                  <CardContent className="p-6 flex items-center">
                    <div className="rounded-xl bg-blue-100 p-3 mr-4">
                      <Trello className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{boardStats.total}</p>
                      <p className="text-sm text-gray-600">Quadros no total</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0 shadow-sm">
                  <CardContent className="p-6 flex items-center">
                    <div className="rounded-xl bg-amber-100 p-3 mr-4">
                      <TrendingUp className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{boardStats.favorites}</p>
                      <p className="text-sm text-gray-600">Favoritos</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-0 shadow-sm">
                  <CardContent className="p-6 flex items-center">
                    <div className="rounded-xl bg-green-100 p-3 mr-4">
                      <Activity className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{boardStats.recent}</p>
                      <p className="text-sm text-gray-600">Criados na semana</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-sm">
                  <CardContent className="p-6 flex items-center">
                    <div className="rounded-xl bg-purple-100 p-3 mr-4">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">1</p>
                      <p className="text-sm text-gray-600">Membro ativo</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 lg:mb-8">
                <Card className="lg:col-span-2 h-80">
                  <CardHeader>
                    <CardTitle>Atividade Semanal</CardTitle>
                    <CardDescription>Número de tarefas concluídas por dia</CardDescription>
                  </CardHeader>
                  <CardContent className="h-64">
                    <BarChart data={weeklyActivity} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status dos Quadros</CardTitle>
                    <CardDescription>Distribuição por categoria</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                          <span className="text-sm">Trabalho</span>
                        </div>
                        <Badge>{Math.round(boards.length * 0.6)}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                          <span className="text-sm">Pessoal</span>
                        </div>
                        <Badge>{Math.round(boards.length * 0.3)}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                          <span className="text-sm">Estudos</span>
                        </div>
                        <Badge>{Math.round(boards.length * 0.1)}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Atividades Recentes</CardTitle>
                    <CardDescription>Últimas ações nos seus quadros</CardDescription>
                  </div>
                  <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                    Ver todas
                  </button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-start justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className={`rounded-full p-2 mt-1 ${
                            activity.type === 'created' ? 'bg-blue-100 text-blue-600' :
                            activity.type === 'updated' ? 'bg-green-100 text-green-600' :
                            activity.type === 'completed' ? 'bg-purple-100 text-purple-600' :
                            'bg-amber-100 text-amber-600'
                          }`}>
                            {activity.type === 'created' && <Plus size={16} />}
                            {activity.type === 'updated' && <Activity size={16} />}
                            {activity.type === 'completed' && <FileText size={16} />}
                            {activity.type === 'commented' && <Users size={16} />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {activity.user} {activity.type === 'created' ? 'criou' : 
                                              activity.type === 'updated' ? 'atualizou' : 
                                              activity.type === 'completed' ? 'completou' : 
                                              'comentou em'} {activity.target}
                            </p>
                            <p className="text-sm text-gray-500">{activity.time}</p>
                          </div>
                        </div>
                        <button className="p-1 hover:bg-gray-100 rounded-md">
                          <MoreHorizontal size={16} className="text-gray-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}