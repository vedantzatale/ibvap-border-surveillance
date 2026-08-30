import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, User } from '@/types'
import { DEMO_ACCOUNTS } from '@/data/users'

interface AuthState {
  user: User | null
  error: string | null
  login: (operatorId: string, password: string) => boolean
  loginAsDemo: (role: Role) => void
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      error: null,
      login: (operatorId, password) => {
        const match = DEMO_ACCOUNTS.find(
          (a) => a.operatorId.toLowerCase() === operatorId.trim().toLowerCase() && a.password === password,
        )
        if (!match) {
          set({ error: 'Invalid Operator ID or password. Check demo access credentials below.' })
          return false
        }
        const { password: _pw, ...user } = match
        void _pw
        set({ user, error: null })
        return true
      },
      loginAsDemo: (role) => {
        const match = DEMO_ACCOUNTS.find((a) => a.role === role)!
        const { password: _pw, ...user } = match
        void _pw
        set({ user, error: null })
      },
      logout: () => set({ user: null, error: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'ibvap-auth' },
  ),
)
