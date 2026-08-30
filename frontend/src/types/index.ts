// Core domain types for IBVAP. Kept as plain union-literal types (no TS enums)
// so this file stays erasable and trivially portable to a future backend schema.

export type Role = 'command_operator' | 'system_admin' | 'field_officer'

export interface User {
  id: string
  operatorId: string
  name: string
  role: Role
  rank?: string
  postedAt: string // BOP / unit name
  avatarColor: string
}

export type SectorId = 'Sector-04' | 'Sector-07' | 'Sector-09' | 'Sector-12'

export interface Sector {
  id: SectorId
  name: string
  bops: string[]
  /** normalized 0-100 map coordinates for the custom command map */
  x: number
  y: number
}

export interface BOP {
  id: string
  name: string // e.g. "BOP Alpha"
  sector: SectorId
  x: number
  y: number
  personnelStrength: number
}

export type CameraStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED'
export type CameraProtocol = 'RTSP' | 'ONVIF' | 'HTTP'
export type SceneKind = 'fenceline' | 'forest_road' | 'checkpost' | 'riverbank' | 'hill_pass' | 'watchtower' | 'open_terrain'

export interface Camera {
  id: string // CAM-07
  name: string
  bop: string
  sector: SectorId
  x: number
  y: number
  headingDeg: number // for coverage cone on map
  status: CameraStatus
  protocol: CameraProtocol
  fps: number
  latencyMs: number
  edgeNodeId: string
  aiEnabled: boolean
  scene: SceneKind
  lastSeen: string // ISO timestamp
}

export type EdgeNodeStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED'

export interface EdgeNode {
  id: string // EDGE-07
  bop: string
  sector: SectorId
  status: EdgeNodeStatus
  cpuLoad: number
  gpuLoad: number
  storageUsedPct: number
  cameraIds: string[]
  lastHeartbeat: string
}

export type DetectionEventType =
  | 'PERSON_DETECTED'
  | 'VEHICLE_DETECTED'
  | 'FENCE_BREACH'
  | 'WATCHLIST_FACE_MATCH'
  | 'WATCHLIST_PLATE_MATCH'
  | 'SUSPICIOUS_MOVEMENT'
  | 'NIGHT_MOVEMENT'
  | 'GROUP_MOVEMENT'
  | 'CAMERA_OFFLINE'
  | 'EDGE_NODE_OFFLINE'

export type ObjectType = 'Human' | 'Vehicle' | 'Group' | 'Unknown'
export type AlertPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type AlertStatus = 'UNVERIFIED' | 'VERIFIED' | 'FALSE_POSITIVE' | 'ESCALATED' | 'RESOLVED'

export interface DetectionEvent {
  eventId: string
  timestamp: string
  cameraId: string
  sector: SectorId
  objectType: ObjectType
  confidence: number // 0-1
  location: { x: number; y: number }
  alertPriority: AlertPriority
  faceMatchStatus: 'NONE' | 'POTENTIAL_MATCH' | 'CONFIRMED_MATCH'
  faceMatchProbability?: number
  plateNumber?: string
  plateMatchConfidence?: number
  intrusionCount: number
  status: AlertStatus
  evidenceHash: string
  eventType: DetectionEventType
  boundingBox?: { x: number; y: number; w: number; h: number }
  trackId?: string
}

export interface AlertTimelineEntry {
  time: string
  label: string
}

export interface Alert {
  id: string // IBVAP-2026-08-30-00471
  createdAt: string
  event: DetectionEvent
  title: string
  priority: AlertPriority
  status: AlertStatus
  cameraId: string
  sector: SectorId
  bop: string
  objectType: ObjectType
  confidence: number
  fenceCrossing: 'CONFIRMED' | 'NOT_APPLICABLE'
  watchlistMatch: boolean
  watchlistRef?: string
  timeline: AlertTimelineEntry[]
  incidentId?: string
}

export type IncidentStatus = 'UNVERIFIED' | 'VERIFIED' | 'QRT_DISPATCHED' | 'FALSE_POSITIVE' | 'ESCALATED' | 'RESOLVED'

export interface QRTUnit {
  id: string // QRT-03
  distanceKm: number
  etaSeconds: number
  status: 'DISPATCHED' | 'EN_ROUTE' | 'ARRIVED' | 'RESOLVED'
  dispatchedAt: string
  acknowledgedAt?: string
  arrivedAt?: string
  resolvedAt?: string
}

export interface Incident {
  id: string
  alertId: string
  createdAt: string
  threat: string
  sector: SectorId
  bop: string
  cameraId: string
  status: IncidentStatus
  confidence: number
  objectType: ObjectType
  fenceCrossing: 'CONFIRMED' | 'NOT_APPLICABLE'
  frsStatus: string
  anprStatus: string
  behavior: string
  threatClassification: 'LOW RISK' | 'MODERATE RISK' | 'HIGH RISK' | 'CRITICAL RISK'
  timeline: AlertTimelineEntry[]
  qrt?: QRTUnit
  resolvedAt?: string
  falsePositive?: boolean
}

export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface WatchlistPerson {
  id: string // PID-014
  name: string
  photoSeed: string
  threatLevel: ThreatLevel
  addedDate: string
  status: 'ACTIVE' | 'INACTIVE'
  notes: string
}

export type VehicleType = 'Sedan' | 'SUV' | 'Pickup Truck' | 'Motorcycle' | 'Tractor' | 'Heavy Truck'

export interface WatchlistVehicle {
  id: string // VEH-023
  plate: string
  vehicleType: VehicleType
  threatLevel: ThreatLevel
  addedDate: string
  status: 'ACTIVE' | 'INACTIVE'
  notes: string
}

export type FenceType = 'Virtual Fence' | 'Restricted Zone' | 'Patrol Corridor'

export interface VirtualFence {
  id: string
  name: string
  type: FenceType
  cameraId: string
  sector: SectorId
  points: { x: number; y: number }[]
  ruleHuman: AlertPriority
  ruleVehicle: AlertPriority
  createdAt: string
  active: boolean
}

export interface LedgerBlock {
  blockNumber: number
  txId: string
  incidentId: string
  eventSummary: string
  hash: string
  prevHash: string
  timestamp: string
  status: 'VERIFIED ON LEDGER' | 'PENDING'
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  target: string
  detail: string
}

export type ServiceName = 'Central API' | 'Database' | 'AI Inference' | 'Event Stream' | 'Blockchain Ledger' | 'Notification Service'

export interface ServiceHealth {
  name: ServiceName
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE'
  latencyMs: number
}
