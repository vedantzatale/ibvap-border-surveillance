import type { AlertStatus, DetectionEventType, IncidentStatus, QRTUnit } from '@/types'
import { buildAlertAndIncident } from '@/services/simulationEngine'
import { useAlertStore } from '@/store/alertStore'
import { useIncidentStore } from '@/store/incidentStore'
import { useCameraStore } from '@/store/cameraStore'
import { randomFloat, randomInt, pick, weightedPick } from '@/utils/random'

const SEED_WEIGHTS: Record<DetectionEventType, number> = {
  PERSON_DETECTED: 26,
  VEHICLE_DETECTED: 17,
  SUSPICIOUS_MOVEMENT: 11,
  NIGHT_MOVEMENT: 9,
  GROUP_MOVEMENT: 8,
  FENCE_BREACH: 9,
  WATCHLIST_FACE_MATCH: 6,
  WATCHLIST_PLATE_MATCH: 6,
  CAMERA_OFFLINE: 4,
  EDGE_NODE_OFFLINE: 4,
}

const QRT_POOL = ['QRT-01', 'QRT-02', 'QRT-03', 'QRT-04']

/**
 * Populates the alert/incident stores with a plausible day's worth of
 * history at app startup so the Command Dashboard and Analytics pages read
 * as a live system on first login, not an empty shell. Idempotent — safe to
 * call more than once (React StrictMode, HMR).
 */
export function seedRuntimeData() {
  if (useAlertStore.getState().alerts.length > 0) return

  const cameras = useCameraStore.getState().cameras.filter((c) => c.status === 'ONLINE' && c.aiEnabled)
  const now = new Date()
  const dayStart = new Date(now)
  dayStart.setHours(6, 0, 0, 0)
  const elapsedMs = Math.max(now.getTime() - dayStart.getTime(), 60 * 60 * 1000)

  const total = 46
  let activeCount = 0
  const maxActive = 3

  for (let i = 0; i < total; i++) {
    const type = weightedPick(SEED_WEIGHTS)
    if (type === 'CAMERA_OFFLINE' || type === 'EDGE_NODE_OFFLINE') continue // infra events don't need incident lifecycles here
    const camera = pick(cameras)
    const ageMs = Math.random() * elapsedMs
    const timestamp = new Date(now.getTime() - ageMs)

    const built = buildAlertAndIncident(type, camera, { timestamp })
    if (!built) continue
    const { alert, incident } = built

    const isRecent = ageMs < 6 * 60 * 1000
    let alertStatus: AlertStatus = 'RESOLVED'
    let incidentStatus: IncidentStatus = 'RESOLVED'
    let qrt: QRTUnit | undefined

    if (isRecent && activeCount < maxActive) {
      activeCount += 1
      const roll = Math.random()
      if (roll < 0.4) {
        alertStatus = 'UNVERIFIED'
        incidentStatus = 'UNVERIFIED'
      } else {
        alertStatus = 'VERIFIED'
        incidentStatus = roll < 0.75 ? 'VERIFIED' : 'QRT_DISPATCHED'
        if (incidentStatus === 'QRT_DISPATCHED') {
          qrt = {
            id: pick(QRT_POOL),
            distanceKm: randomFloat(1.1, 4.6, 1),
            etaSeconds: randomInt(120, 420),
            status: 'EN_ROUTE',
            dispatchedAt: new Date(timestamp.getTime() + 90 * 1000).toISOString(),
          }
        }
      }
    } else {
      const roll = Math.random()
      if (roll < 0.12) {
        alertStatus = 'FALSE_POSITIVE'
        incidentStatus = 'FALSE_POSITIVE'
      } else {
        alertStatus = 'RESOLVED'
        incidentStatus = 'RESOLVED'
        const dispatchedAt = new Date(timestamp.getTime() + 90 * 1000)
        const resolvedAt = new Date(timestamp.getTime() + randomInt(6, 20) * 60 * 1000)
        qrt = {
          id: pick(QRT_POOL),
          distanceKm: randomFloat(1.1, 4.6, 1),
          etaSeconds: randomInt(120, 420),
          status: 'RESOLVED',
          dispatchedAt: dispatchedAt.toISOString(),
          acknowledgedAt: new Date(dispatchedAt.getTime() + 30 * 1000).toISOString(),
          arrivedAt: new Date(resolvedAt.getTime() - 60 * 1000).toISOString(),
          resolvedAt: resolvedAt.toISOString(),
        }
        incident.resolvedAt = resolvedAt.toISOString()
      }
    }

    alert.status = alertStatus
    incident.status = incidentStatus
    incident.qrt = qrt

    useAlertStore.getState().addAlert(alert)
    useIncidentStore.getState().addIncident(incident)
  }
}
