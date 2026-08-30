import type { WatchlistPerson } from '@/types'
import { WATCHLIST_PERSONS } from '@/data/watchlist'
import { randomFloat, pick } from '@/utils/random'

export interface FaceMatchResult {
  status: 'NONE' | 'POTENTIAL_MATCH' | 'CONFIRMED_MATCH'
  probability?: number
  person?: WatchlistPerson
}

/** Abstraction over FRS (production: RetinaFace/ArcFace embedding search against the watchlist index). */
export interface FaceRecognitionService {
  matchAgainstWatchlist(forceMatch: boolean): FaceMatchResult
}

export class MockFaceRecognitionService implements FaceRecognitionService {
  matchAgainstWatchlist(forceMatch: boolean): FaceMatchResult {
    if (!forceMatch) return { status: 'NONE' }
    const active = WATCHLIST_PERSONS.filter((p) => p.status === 'ACTIVE')
    const person = pick(active)
    const probability = randomFloat(0.82, 0.97)
    return { status: probability > 0.9 ? 'CONFIRMED_MATCH' : 'POTENTIAL_MATCH', probability, person }
  }
}

export const faceRecognitionService: FaceRecognitionService = new MockFaceRecognitionService()
