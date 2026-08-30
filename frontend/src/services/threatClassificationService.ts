import type { AlertPriority, DetectionEvent, Incident } from '@/types'

export interface ClassificationResult {
  priority: AlertPriority
  threatClassification: Incident['threatClassification']
  behavior: string
}

/** Abstraction over rule/ML-based threat scoring, fed by fence-crossing + watchlist signals. */
export interface ThreatClassificationService {
  classify(event: DetectionEvent, fenceCrossing: boolean, watchlistMatch: boolean): ClassificationResult
}

const BEHAVIOR_BY_EVENT: Record<string, string> = {
  FENCE_BREACH: 'Abnormal movement — restricted zone crossing',
  SUSPICIOUS_MOVEMENT: 'Erratic movement pattern, loitering near perimeter',
  NIGHT_MOVEMENT: 'Unscheduled movement during low-visibility hours',
  GROUP_MOVEMENT: 'Coordinated multi-person movement',
  WATCHLIST_FACE_MATCH: 'Identity flagged on active watchlist',
  WATCHLIST_PLATE_MATCH: 'Vehicle flagged on active watchlist',
  PERSON_DETECTED: 'Routine movement, under observation',
  VEHICLE_DETECTED: 'Routine vehicular movement',
}

export class MockThreatClassificationService implements ThreatClassificationService {
  classify(event: DetectionEvent, fenceCrossing: boolean, watchlistMatch: boolean): ClassificationResult {
    let priority: AlertPriority = 'LOW'
    let threatClassification: Incident['threatClassification'] = 'LOW RISK'

    if (fenceCrossing || event.eventType === 'FENCE_BREACH') {
      priority = 'CRITICAL'
      threatClassification = 'CRITICAL RISK'
    } else if (watchlistMatch) {
      priority = 'HIGH'
      threatClassification = 'HIGH RISK'
    } else if (event.eventType === 'GROUP_MOVEMENT' || event.eventType === 'SUSPICIOUS_MOVEMENT') {
      priority = 'MEDIUM'
      threatClassification = 'MODERATE RISK'
    } else if (event.eventType === 'NIGHT_MOVEMENT') {
      priority = 'MEDIUM'
      threatClassification = 'MODERATE RISK'
    } else {
      priority = 'LOW'
      threatClassification = 'LOW RISK'
    }

    return { priority, threatClassification, behavior: BEHAVIOR_BY_EVENT[event.eventType] ?? 'Under classification' }
  }
}

export const threatClassificationService: ThreatClassificationService = new MockThreatClassificationService()
