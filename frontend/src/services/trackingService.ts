import type { DetectionEvent } from '@/types'
import { generateTrackId } from '@/utils/id'

/** Abstraction over multi-object tracking (production: ByteTrack on the edge node). */
export interface TrackingService {
  assignTrack(event: DetectionEvent): { trackId: string; active: boolean }
}

export class MockTrackingService implements TrackingService {
  assignTrack(_event: DetectionEvent): { trackId: string; active: boolean } {
    return { trackId: generateTrackId(), active: true }
  }
}

export const trackingService: TrackingService = new MockTrackingService()
