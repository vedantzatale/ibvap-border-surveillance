import { create } from 'zustand'
import type { WatchlistPerson, WatchlistVehicle } from '@/types'
import { WATCHLIST_PERSONS, WATCHLIST_VEHICLES } from '@/data/watchlist'

interface WatchlistState {
  persons: WatchlistPerson[]
  vehicles: WatchlistVehicle[]
  addPerson: (p: WatchlistPerson) => void
  removePerson: (id: string) => void
  addVehicle: (v: WatchlistVehicle) => void
  removeVehicle: (id: string) => void
}

export const useWatchlistStore = create<WatchlistState>((set) => ({
  persons: WATCHLIST_PERSONS,
  vehicles: WATCHLIST_VEHICLES,
  addPerson: (p) => set((s) => ({ persons: [p, ...s.persons] })),
  removePerson: (id) => set((s) => ({ persons: s.persons.filter((p) => p.id !== id) })),
  addVehicle: (v) => set((s) => ({ vehicles: [v, ...s.vehicles] })),
  removeVehicle: (id) => set((s) => ({ vehicles: s.vehicles.filter((v) => v.id !== id) })),
}))
