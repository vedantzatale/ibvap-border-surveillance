import type { WatchlistVehicle } from '@/types'
import { WATCHLIST_VEHICLES } from '@/data/watchlist'
import { randomFloat, randomPlate, pick } from '@/utils/random'

export interface PlateReadResult {
  plate: string
  confidence: number
  watchlistMatch?: WatchlistVehicle
}

/** Abstraction over ANPR (production: PaddleOCR plate detection + recognition pipeline). */
export interface ANPRService {
  readPlate(forceMatch: boolean): PlateReadResult
}

export class MockANPRService implements ANPRService {
  readPlate(forceMatch: boolean): PlateReadResult {
    if (forceMatch) {
      const active = WATCHLIST_VEHICLES.filter((v) => v.status === 'ACTIVE')
      const vehicle = pick(active)
      return { plate: vehicle.plate, confidence: randomFloat(0.88, 0.98), watchlistMatch: vehicle }
    }
    return { plate: randomPlate(), confidence: randomFloat(0.75, 0.95) }
  }
}

export const anprService: ANPRService = new MockANPRService()
