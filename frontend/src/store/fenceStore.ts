import { create } from 'zustand'
import type { VirtualFence } from '@/types'
import { SEED_FENCES } from '@/data/fences'

interface FenceState {
  fences: VirtualFence[]
  addFence: (fence: VirtualFence) => void
  removeFence: (id: string) => void
  toggleActive: (id: string) => void
}

export const useFenceStore = create<FenceState>((set) => ({
  fences: SEED_FENCES,
  addFence: (fence) => set((s) => ({ fences: [fence, ...s.fences] })),
  removeFence: (id) => set((s) => ({ fences: s.fences.filter((f) => f.id !== id) })),
  toggleActive: (id) => set((s) => ({ fences: s.fences.map((f) => (f.id === id ? { ...f, active: !f.active } : f)) })),
}))
