import type { Camera, DetectionEvent, DetectionEventType, ObjectType } from '@/types'
import { generateEventId } from '@/utils/id'
import { randomFloat, randomInt, randomPlate } from '@/utils/random'

/**
 * Abstraction over the perception layer. In production this would call a
 * FastAPI endpoint backed by YOLOv8 + ByteTrack running on the edge nodes;
 * for the demo it synthesizes plausible events from the camera roster.
 */
export interface DetectionService {
  generateEvent(eventType: DetectionEventType, camera: Camera): DetectionEvent
}

const OBJECT_TYPE_BY_EVENT: Partial<Record<DetectionEventType, ObjectType>> = {
  PERSON_DETECTED: 'Human',
  FENCE_BREACH: 'Human',
  SUSPICIOUS_MOVEMENT: 'Human',
  NIGHT_MOVEMENT: 'Human',
  WATCHLIST_FACE_MATCH: 'Human',
  GROUP_MOVEMENT: 'Group',
  VEHICLE_DETECTED: 'Vehicle',
  WATCHLIST_PLATE_MATCH: 'Vehicle',
}

export class MockDetectionService implements DetectionService {
  generateEvent(eventType: DetectionEventType, camera: Camera): DetectionEvent {
    const objectType = OBJECT_TYPE_BY_EVENT[eventType] ?? 'Unknown'
    const isFence = eventType === 'FENCE_BREACH'
    const confidence = randomFloat(isFence ? 0.88 : 0.72, 0.98)
    const boxW = objectType === 'Vehicle' ? randomInt(16, 24) : randomInt(6, 11)
    const boxH = objectType === 'Vehicle' ? randomInt(10, 14) : randomInt(14, 22)
    const boxX = randomInt(5, 95 - boxW)
    const boxY = randomInt(5, 95 - boxH)

    const event: DetectionEvent = {
      eventId: generateEventId(),
      timestamp: new Date().toISOString(),
      cameraId: camera.id,
      sector: camera.sector,
      objectType,
      confidence,
      location: { x: camera.x, y: camera.y },
      alertPriority: 'LOW', // set by ThreatClassificationService
      faceMatchStatus: 'NONE',
      intrusionCount: objectType === 'Group' ? randomInt(3, 6) : 1,
      status: 'UNVERIFIED',
      evidenceHash: '',
      eventType,
      boundingBox: { x: boxX, y: boxY, w: boxW, h: boxH },
    }

    if (eventType === 'WATCHLIST_PLATE_MATCH' || (eventType === 'VEHICLE_DETECTED' && Math.random() < 0.3)) {
      event.plateNumber = randomPlate()
      event.plateMatchConfidence = randomFloat(0.85, 0.97)
    }

    return event
  }
}

export const detectionService: DetectionService = new MockDetectionService()
