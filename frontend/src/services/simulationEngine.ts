import type { Alert, AlertTimelineEntry, Camera, DetectionEventType, Incident, ObjectType } from '@/types'
import { useCameraStore } from '@/store/cameraStore'
import { useAlertStore } from '@/store/alertStore'
import { useIncidentStore } from '@/store/incidentStore'
import { useSimulationStore } from '@/store/simulationStore'
import { useToastStore } from '@/store/toastStore'
import type { ToastKind } from '@/store/toastStore'
import { detectionService } from './detectionService'
import { trackingService } from './trackingService'
import { faceRecognitionService } from './faceRecognitionService'
import { anprService } from './anprService'
import { threatClassificationService } from './threatClassificationService'
import { generateIncidentId } from '@/utils/id'
import { pick, weightedPick } from '@/utils/random'

const EVENT_WEIGHTS: Record<DetectionEventType, number> = {
  PERSON_DETECTED: 22,
  VEHICLE_DETECTED: 15,
  SUSPICIOUS_MOVEMENT: 10,
  NIGHT_MOVEMENT: 8,
  GROUP_MOVEMENT: 8,
  FENCE_BREACH: 9,
  WATCHLIST_FACE_MATCH: 7,
  WATCHLIST_PLATE_MATCH: 7,
  CAMERA_OFFLINE: 4,
  EDGE_NODE_OFFLINE: 4,
}

const TITLES: Record<DetectionEventType, string> = {
  PERSON_DETECTED: 'Person Detected',
  VEHICLE_DETECTED: 'Vehicle Detected',
  FENCE_BREACH: 'Virtual Fence Breach',
  WATCHLIST_FACE_MATCH: 'Watchlist Face Match',
  WATCHLIST_PLATE_MATCH: 'Watchlist Vehicle Detected',
  SUSPICIOUS_MOVEMENT: 'Suspicious Movement',
  NIGHT_MOVEMENT: 'Night Movement Detected',
  GROUP_MOVEMENT: 'Suspicious Group Movement',
  CAMERA_OFFLINE: 'Camera Offline',
  EDGE_NODE_OFFLINE: 'Edge Node Offline',
}

const TOAST_KIND_BY_PRIORITY: Record<string, ToastKind> = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'info',
}

function addSec(d: Date, s: number): Date {
  return new Date(d.getTime() + s * 1000)
}
function fmtTime(d: Date): string {
  return d.toLocaleTimeString('en-IN', { hour12: false })
}

function objectLabel(objectType: ObjectType): string {
  if (objectType === 'Human') return 'Person'
  if (objectType === 'Vehicle') return 'Vehicle'
  if (objectType === 'Group') return 'Group'
  return 'Object'
}

function buildTimeline(t0: Date, objectType: ObjectType, fenceCrossing: boolean, watchlistMatch: boolean): AlertTimelineEntry[] {
  const entries: AlertTimelineEntry[] = []
  let t = new Date(t0)
  entries.push({ time: fmtTime(t), label: `${objectLabel(objectType)} detected` })
  t = addSec(t, 2)
  entries.push({ time: fmtTime(t), label: 'Object tracked' })
  if (fenceCrossing) {
    t = addSec(t, 3)
    entries.push({ time: fmtTime(t), label: 'Virtual fence crossed' })
  }
  if (watchlistMatch) {
    t = addSec(t, 1)
    entries.push({ time: fmtTime(t), label: 'Watchlist match confirmed' })
  }
  t = addSec(t, 1)
  entries.push({ time: fmtTime(t), label: 'Threat classifier triggered' })
  t = addSec(t, 1)
  entries.push({ time: fmtTime(t), label: 'Alert generated' })
  t = addSec(t, 1)
  entries.push({ time: fmtTime(t), label: 'Operator notified' })
  return entries
}

function pickCamera(cameraId?: string): Camera | undefined {
  const { cameras } = useCameraStore.getState()
  if (cameraId) return cameras.find((c) => c.id === cameraId)
  const pool = cameras.filter((c) => c.status === 'ONLINE' && c.aiEnabled)
  return pool.length ? pick(pool) : undefined
}

interface EmitOptions {
  cameraId?: string
  silent?: boolean
  /** Backdate the event for historical/demo seeding instead of using "now". */
  timestamp?: Date
}

/** Pure construction of an Alert+Incident pair, with no store writes or side effects — reused by both the live emit() path and historical seeding. */
export function buildAlertAndIncident(eventType: DetectionEventType, camera: Camera, opts: EmitOptions = {}): { alert: Alert; incident: Incident } | null {
  const event = detectionService.generateEvent(eventType, camera)
  if (opts.timestamp) event.timestamp = opts.timestamp.toISOString()
  trackingService.assignTrack(event)

  const fenceCrossing = eventType === 'FENCE_BREACH'
  const faceMatch = faceRecognitionService.matchAgainstWatchlist(eventType === 'WATCHLIST_FACE_MATCH')
  const plateRead =
    eventType === 'WATCHLIST_PLATE_MATCH' || event.plateNumber
      ? anprService.readPlate(eventType === 'WATCHLIST_PLATE_MATCH')
      : undefined

  if (plateRead) {
    event.plateNumber = plateRead.plate
    event.plateMatchConfidence = plateRead.confidence
  }
  event.faceMatchStatus = faceMatch.status
  event.faceMatchProbability = faceMatch.probability

  const watchlistMatch = faceMatch.status !== 'NONE' || Boolean(plateRead?.watchlistMatch)
  const classification = threatClassificationService.classify(event, fenceCrossing, watchlistMatch)
  event.alertPriority = classification.priority

  const id = generateIncidentId()
  const t0 = new Date(event.timestamp)
  const timeline = buildTimeline(t0, event.objectType, fenceCrossing, watchlistMatch)

  const frsStatus = faceMatch.status === 'NONE'
    ? 'No Watchlist Match'
    : `${faceMatch.status === 'CONFIRMED_MATCH' ? 'Confirmed Match' : 'Potential Match'} — ${faceMatch.person?.name} (${Math.round((faceMatch.probability ?? 0) * 100)}%)`

  const anprStatus = event.plateNumber
    ? `${event.plateNumber} — ${Math.round((event.plateMatchConfidence ?? 0) * 100)}% confidence${plateRead?.watchlistMatch ? ' — WATCHLIST MATCH' : ''}`
    : 'N/A'

  const alert: Alert = {
    id,
    createdAt: event.timestamp,
    event,
    title: TITLES[eventType],
    priority: classification.priority,
    status: 'UNVERIFIED',
    cameraId: camera.id,
    sector: camera.sector,
    bop: camera.bop,
    objectType: event.objectType,
    confidence: event.confidence,
    fenceCrossing: fenceCrossing ? 'CONFIRMED' : 'NOT_APPLICABLE',
    watchlistMatch,
    watchlistRef: faceMatch.person?.id ?? plateRead?.watchlistMatch?.id,
    timeline,
    incidentId: id,
  }

  const incident: Incident = {
    id,
    alertId: id,
    createdAt: event.timestamp,
    threat: TITLES[eventType],
    sector: camera.sector,
    bop: camera.bop,
    cameraId: camera.id,
    status: 'UNVERIFIED',
    confidence: event.confidence,
    objectType: event.objectType,
    fenceCrossing: fenceCrossing ? 'CONFIRMED' : 'NOT_APPLICABLE',
    frsStatus,
    anprStatus,
    behavior: classification.behavior,
    threatClassification: classification.threatClassification,
    timeline,
  }

  return { alert, incident }
}

/** Builds and dispatches one Alert (+ linked Incident) for the given event type. Returns the alert, or null for infra events with no online target. */
function emit(eventType: DetectionEventType, opts: EmitOptions = {}): Alert | null {
  if (eventType === 'CAMERA_OFFLINE') return emitCameraOffline(opts)
  if (eventType === 'EDGE_NODE_OFFLINE') return emitEdgeNodeOffline(opts)

  const camera = pickCamera(opts.cameraId)
  if (!camera) return null

  const built = buildAlertAndIncident(eventType, camera, opts)
  if (!built) return null
  const { alert, incident } = built

  useAlertStore.getState().addAlert(alert)
  useIncidentStore.getState().addIncident(incident)

  if (alert.event.boundingBox) {
    useCameraStore.getState().addOverlay({
      cameraId: camera.id,
      objectType: alert.event.objectType,
      confidence: alert.event.confidence,
      box: alert.event.boundingBox,
      label: `${objectLabel(alert.event.objectType).toUpperCase()} #${alert.event.trackId ?? ''}`,
      plate: alert.event.plateNumber,
      expiresAt: Date.now() + 9000,
    })
  }

  if (!opts.silent) {
    useToastStore.getState().push({
      kind: TOAST_KIND_BY_PRIORITY[alert.priority] ?? 'info',
      title: alert.title,
      message: `${camera.bop} / ${camera.id} — ${Math.round(alert.event.confidence * 100)}% confidence`,
    })
  }

  return alert
}

function emitCameraOffline(opts: EmitOptions): Alert | null {
  const { cameras } = useCameraStore.getState()
  const target = opts.cameraId ? cameras.find((c) => c.id === opts.cameraId) : pick(cameras.filter((c) => c.status === 'ONLINE'))
  if (!target) return null
  useCameraStore.getState().setCameraStatus(target.id, 'OFFLINE')

  const id = generateIncidentId()
  const now = new Date()
  const timeline: AlertTimelineEntry[] = [
    { time: fmtTime(now), label: 'Heartbeat lost' },
    { time: fmtTime(addSec(now, 1)), label: 'Camera marked OFFLINE' },
    { time: fmtTime(addSec(now, 2)), label: 'Alert generated' },
  ]
  const alert: Alert = {
    id,
    createdAt: now.toISOString(),
    event: {
      eventId: id,
      timestamp: now.toISOString(),
      cameraId: target.id,
      sector: target.sector,
      objectType: 'Unknown',
      confidence: 1,
      location: { x: target.x, y: target.y },
      alertPriority: 'HIGH',
      faceMatchStatus: 'NONE',
      intrusionCount: 0,
      status: 'UNVERIFIED',
      evidenceHash: '',
      eventType: 'CAMERA_OFFLINE',
    },
    title: TITLES.CAMERA_OFFLINE,
    priority: 'HIGH',
    status: 'UNVERIFIED',
    cameraId: target.id,
    sector: target.sector,
    bop: target.bop,
    objectType: 'Unknown',
    confidence: 1,
    fenceCrossing: 'NOT_APPLICABLE',
    watchlistMatch: false,
    timeline,
    incidentId: id,
  }
  const incident: Incident = {
    id,
    alertId: id,
    createdAt: now.toISOString(),
    threat: TITLES.CAMERA_OFFLINE,
    sector: target.sector,
    bop: target.bop,
    cameraId: target.id,
    status: 'UNVERIFIED',
    confidence: 1,
    objectType: 'Unknown',
    fenceCrossing: 'NOT_APPLICABLE',
    frsStatus: 'N/A',
    anprStatus: 'N/A',
    behavior: 'Camera heartbeat lost — possible tampering, power loss, or link failure.',
    threatClassification: 'MODERATE RISK',
    timeline,
  }
  useAlertStore.getState().addAlert(alert)
  useIncidentStore.getState().addIncident(incident)
  useToastStore.getState().push({ kind: 'high', title: 'Camera offline', message: `${target.id} — last heartbeat lost` })
  return alert
}

function emitEdgeNodeOffline(opts: EmitOptions): Alert | null {
  const { edgeNodes } = useCameraStore.getState()
  const target = opts.cameraId
    ? edgeNodes.find((n) => n.id === opts.cameraId)
    : pick(edgeNodes.filter((n) => n.status === 'ONLINE'))
  if (!target) return null
  useCameraStore.getState().setEdgeNodeStatus(target.id, 'OFFLINE')
  useToastStore.getState().push({ kind: 'high', title: 'Edge node offline', message: `${target.id} — store-and-forward engaged` })
  return null
}

let intervalId: ReturnType<typeof setInterval> | null = null

function scheduleNext() {
  if (intervalId) clearTimeout(intervalId)
  const delay = 6000 + Math.random() * 6000
  intervalId = setTimeout(() => {
    if (useSimulationStore.getState().running) {
      const type = weightedPick(EVENT_WEIGHTS)
      emit(type)
      useSimulationStore.getState().registerTick()
    }
    scheduleNext()
  }, delay)
}

export const simulationEngine = {
  start() {
    useSimulationStore.getState().setRunning(true)
    if (!intervalId) scheduleNext()
  },
  pause() {
    useSimulationStore.getState().setRunning(false)
  },
  toggle() {
    const running = useSimulationStore.getState().running
    if (running) this.pause()
    else this.start()
  },
  emit,
  /** Scripted "Scenario 7" story beat used by the Full Incident Scenario demo button. */
  runFullIncidentScenario(onStep?: (step: string) => void): Promise<string | null> {
    const camera = pickCamera('CAM-07')
    onStep?.('Person appears on CAM-07')
    return new Promise((resolve) => {
      setTimeout(() => onStep?.('AI bounding box + tracking active'), 1200)
      setTimeout(() => onStep?.('Person enters restricted GIS zone'), 2600)
      setTimeout(() => {
        const alert = emit('FENCE_BREACH', { cameraId: camera?.id ?? 'CAM-07' })
        onStep?.('CRITICAL alert: Virtual Fence Breach')
        resolve(alert?.id ?? null)
      }, 3600)
    })
  },
}
