import type { Camera, EdgeNode, SceneKind } from '@/types'
import { BOPS } from './geo'

const SCENES: SceneKind[] = ['fenceline', 'forest_road', 'checkpost', 'riverbank', 'hill_pass', 'watchtower', 'open_terrain']

// 3 cameras per BOP, offset slightly around the BOP marker, cycling scene types
// for visual variety across the camera wall.
const OFFSETS = [
  { dx: -2.2, dy: -1.4, heading: 40 },
  { dx: 2.4, dy: 0.6, heading: 160 },
  { dx: -0.3, dy: 2.3, heading: 260 },
]

// Ordered so BOP Alpha (Sector-07) lands on CAM-07/08/09 — the flagship
// camera used throughout the demo's scripted incident scenario.
const BOP_ORDER = ['bop-charlie', 'bop-delta', 'bop-alpha', 'bop-bravo', 'bop-echo', 'bop-foxtrot', 'bop-golf', 'bop-hotel']
const ORDERED_BOPS = BOP_ORDER.map((id) => BOPS.find((b) => b.id === id)!)

function buildCameras(): Camera[] {
  const cams: Camera[] = []
  let idx = 0
  ORDERED_BOPS.forEach((bop) => {
    OFFSETS.forEach((off, i) => {
      idx += 1
      const num = idx.toString().padStart(2, '0')
      cams.push({
        id: `CAM-${num}`,
        name: `${bop.name} — Post ${i + 1}`,
        bop: bop.name,
        sector: bop.sector,
        x: bop.x + off.dx,
        y: bop.y + off.dy,
        headingDeg: off.heading,
        status: 'ONLINE',
        protocol: i === 1 ? 'ONVIF' : 'RTSP',
        fps: [24, 25, 30][i % 3],
        latencyMs: 30 + ((idx * 7) % 45),
        edgeNodeId: `EDGE-${num}`,
        aiEnabled: true,
        scene: SCENES[idx % SCENES.length],
        lastSeen: new Date().toISOString(),
      })
    })
  })
  return cams
}

export const CAMERAS: Camera[] = buildCameras()

// Two cameras start offline for a realistic baseline (matches System Health copy)
const OFFLINE_IDS = ['CAM-05', 'CAM-14']
OFFLINE_IDS.forEach((id) => {
  const cam = CAMERAS.find((c) => c.id === id)
  if (cam) cam.status = 'OFFLINE'
})

function buildEdgeNodes(): EdgeNode[] {
  return CAMERAS.map((cam) => ({
    id: cam.edgeNodeId,
    bop: cam.bop,
    sector: cam.sector,
    status: 'ONLINE',
    cpuLoad: 30 + ((CAMERAS.indexOf(cam) * 11) % 55),
    gpuLoad: 20 + ((CAMERAS.indexOf(cam) * 17) % 60),
    storageUsedPct: 40 + ((CAMERAS.indexOf(cam) * 5) % 50),
    cameraIds: [cam.id],
    lastHeartbeat: new Date().toISOString(),
  }))
}

export const EDGE_NODES: EdgeNode[] = buildEdgeNodes()

const EDGE_OFFLINE_IDS = ['EDGE-05', 'EDGE-14', 'EDGE-11']
EDGE_OFFLINE_IDS.forEach((id) => {
  const node = EDGE_NODES.find((n) => n.id === id)
  if (node) node.status = 'OFFLINE'
})
