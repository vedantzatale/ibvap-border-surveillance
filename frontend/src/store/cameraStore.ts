import { create } from 'zustand'
import type { Camera, CameraStatus, EdgeNode, EdgeNodeStatus, ObjectType } from '@/types'
import { CAMERAS, EDGE_NODES } from '@/data/cameras'

export interface DetectionOverlay {
  id: string
  cameraId: string
  objectType: ObjectType
  confidence: number
  box: { x: number; y: number; w: number; h: number }
  label: string
  expiresAt: number
  plate?: string
}

interface CameraState {
  cameras: Camera[]
  edgeNodes: EdgeNode[]
  overlays: DetectionOverlay[]
  setCameraStatus: (id: string, status: CameraStatus) => void
  setEdgeNodeStatus: (id: string, status: EdgeNodeStatus) => void
  addCamera: (camera: Camera) => void
  updateCamera: (id: string, patch: Partial<Camera>) => void
  addOverlay: (overlay: Omit<DetectionOverlay, 'id'>) => void
  pruneExpiredOverlays: () => void
}

export const useCameraStore = create<CameraState>((set) => ({
  cameras: CAMERAS,
  edgeNodes: EDGE_NODES,
  overlays: [],
  setCameraStatus: (id, status) =>
    set((s) => ({
      cameras: s.cameras.map((c) => (c.id === id ? { ...c, status, lastSeen: new Date().toISOString() } : c)),
    })),
  setEdgeNodeStatus: (id, status) =>
    set((s) => ({ edgeNodes: s.edgeNodes.map((n) => (n.id === id ? { ...n, status, lastHeartbeat: new Date().toISOString() } : n)) })),
  addCamera: (camera) => set((s) => ({ cameras: [...s.cameras, camera] })),
  updateCamera: (id, patch) => set((s) => ({ cameras: s.cameras.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
  addOverlay: (overlay) =>
    set((s) => ({
      overlays: [...s.overlays, { ...overlay, id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }],
    })),
  pruneExpiredOverlays: () =>
    set((s) => {
      const now = Date.now()
      const kept = s.overlays.filter((o) => o.expiresAt > now)
      return kept.length === s.overlays.length ? s : { overlays: kept }
    }),
}))
