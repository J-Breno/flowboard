'use client'

import { useState, useEffect } from 'react'
import { User, AuthResponse, loginUser, registerUser, logoutUser } from '@/utils/auth'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (currentUser) {
      setUser(JSON.parse(currentUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = loginUser(email, password)
    if (response.success && response.user) {
      setUser(response.user)
      toast.success('Login realizado com sucesso!')
      router.push('/')
    } else {
      toast.error(response.message || 'Erro ao fazer login')
    }
    return response
  }

  const register = async (email: string, password: string, name: string): Promise<AuthResponse> => {
    const response = registerUser(email, password, name)
    if (response.success) {
      toast.success('Conta criada com sucesso! Faça login para continuar.')
      router.push('/login')
    } else {
      toast.error(response.message || 'Erro ao criar conta')
    }
    return response
  }

  const logout = (): void => {
    logoutUser()
    setUser(null)
    toast.info('Logout realizado com sucesso')
    router.push('/login')
  }

  return {
    user,
    loading,
    login,
    register,
    logout
  }
}