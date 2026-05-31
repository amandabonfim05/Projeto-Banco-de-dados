import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: (() => { try { return JSON.parse(localStorage.getItem('knoot_user') || 'null') } catch { return null } })(),
  token: localStorage.getItem('knoot_token'),

  setAuth: (user, token) => {
    localStorage.setItem('knoot_token', token)
    localStorage.setItem('knoot_user', JSON.stringify(user))
    set({ user, token })
  },

  logout: () => {
    localStorage.removeItem('knoot_token')
    localStorage.removeItem('knoot_user')
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!get().token,
}))
