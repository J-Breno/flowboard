export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  user?: User
}

export const registerUser = (email: string, password: string, name: string): AuthResponse => {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  
  if (users.find((user: any) => user.email === email)) {
    return {
      success: false,
      message: 'Usuário já existe'
    }
  }

  const newUser: User = {
    id: Math.random().toString(36).substr(2, 9),
    email,
    name,
    createdAt: new Date().toISOString()
  }

  users.push({ ...newUser, password })
  localStorage.setItem('users', JSON.stringify(users))
  
  return {
    success: true,
    user: newUser
  }
}

export const loginUser = (email: string, password: string): AuthResponse => {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  const user = users.find((u: any) => u.email === email && u.password === password)
  
  if (!user) {
    return {
      success: false,
      message: 'Email ou senha inválidos'
    }
  }

  const { password: _, ...userWithoutPassword } = user
  localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword))
  
  return {
    success: true,
    user: userWithoutPassword
  }
}

export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') return null
  const user = localStorage.getItem('currentUser')
  return user ? JSON.parse(user) : null
}

export const logoutUser = (): void => {
  localStorage.removeItem('currentUser')
}