export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface Board {
  id: string
  title: string
  description?: string
  backgroundColor: string
  backgroundImage?: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Card {
  id: string
  title: string
  description?: string
  dueDate?: string
  labels?: string[]
  attachments?: number
  comments?: number
  columnId: string
  userId: string
  position: number
  createdAt: string
  updatedAt: string
}

export interface Column {
  id: string
  title: string
  boardId: string
  userId: string
  position: number
  cards: Card[]
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  user?: User
}