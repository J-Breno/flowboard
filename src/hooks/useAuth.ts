'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface User {
  id: string
  name: string
  email: string
}

interface AuthState {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  updateUser: (userData: Partial<User> & { password?: string }) => Promise<boolean>
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      
      login: async (email: string, password: string) => {
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const user = users.find((u: any) => u.email === email && u.password === password)
        
        if (user) {
          set({ user: { id: user.id, name: user.name, email: user.email } })
          return true
        }
        return false
      },
      
      register: async (name: string, email: string, password: string) => {
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        
        // Verificar se o email já existe
        if (users.some((u: any) => u.email === email)) {
          return false
        }
        
        const newUser = {
          id: Math.random().toString(36).substr(2, 9),
          name,
          email,
          password
        }
        
        users.push(newUser)
        localStorage.setItem('users', JSON.stringify(users))
        
        set({ user: { id: newUser.id, name: newUser.name, email: newUser.email } })
        return true
      },
      
      logout: () => {
        set({ user: null })
      },
      
      updateUser: async (userData: Partial<User> & { password?: string }) => {
        const { user } = get()
        if (!user) return false
        
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const userIndex = users.findIndex((u: any) => u.id === user.id)
        
        if (userIndex === -1) return false
        
        users[userIndex] = {
          ...users[userIndex],
          name: userData.name || users[userIndex].name,
          email: userData.email || users[userIndex].email,
          password: userData.password || users[userIndex].password
        }
        
        localStorage.setItem('users', JSON.stringify(users))
        
        set({
          user: {
            ...user,
            name: userData.name || user.name,
            email: userData.email || user.email
          }
        })
        
        return true
      }
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)