import { create } from 'zustand'

interface SimulationState {
  running: boolean
  tickCount: number
  lastEventAt: string | null
  setRunning: (running: boolean) => void
  registerTick: () => void
}

export const useSimulationStore = create<SimulationState>((set) => ({
  running: false,
  tickCount: 0,
  lastEventAt: null,
  setRunning: (running) => set({ running }),
  registerTick: () => set((s) => ({ tickCount: s.tickCount + 1, lastEventAt: new Date().toISOString() })),
}))
