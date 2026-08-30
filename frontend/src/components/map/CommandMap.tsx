import { useRef } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import type { Camera, VirtualFence } from '@/types'
import { BOPS, BORDER_LINE, BORDER_ROADS, CHECK_POSTS, SECTORS } from '@/data/geo'
import { cn } from '@/utils/cn'

export interface IncidentMarker {
  id: string
  x: number
  y: number
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
}

export interface QrtMarker {
  id: string
  x: number
  y: number
}

const STATUS_COLOR: Record<string, string> = {
  ONLINE: '#22c55e',
  OFFLINE: '#ef4444',
  DEGRADED: '#f59e0b',
}

const PRIORITY_COLOR: Record<string, string> = {
  CRITICAL: '#ef4444',
  HIGH: '#f97316',
  MEDIUM: '#f59e0b',
  LOW: '#3b82f6',
}

export function CommandMap({
  cameras,
  fences = [],
  incidents = [],
  qrts = [],
  selectedCameraId,
  onCameraClick,
  onMapClick,
  drawingPoints,
  className,
  showFenceLabels = true,
  showCameraLabels = true,
}: {
  cameras: Camera[]
  fences?: VirtualFence[]
  incidents?: IncidentMarker[]
  qrts?: QrtMarker[]
  selectedCameraId?: string
  onCameraClick?: (camera: Camera) => void
  onMapClick?: (pt: { x: number; y: number }) => void
  drawingPoints?: { x: number; y: number }[]
  className?: string
  showFenceLabels?: boolean
  showCameraLabels?: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)

  function toSvgPoint(e: ReactMouseEvent<SVGSVGElement>): { x: number; y: number } | null {
    const svg = svgRef.current
    if (!svg) return null
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const loc = pt.matrixTransform(ctm.inverse())
    return { x: Math.max(0, Math.min(100, loc.x)), y: Math.max(0, Math.min(100, loc.y)) }
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className={cn('h-full w-full select-none', onMapClick && 'cursor-crosshair', className)}
      onClick={(e) => {
        if (!onMapClick) return
        const p = toSvgPoint(e)
        if (p) onMapClick(p)
      }}
    >
      <defs>
        <radialGradient id="terrainGlow" cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#131d2c" />
          <stop offset="100%" stopColor="#070a10" />
        </radialGradient>
        <pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M4 0H0V4" fill="none" stroke="#1c2536" strokeWidth="0.15" />
        </pattern>
        <marker id="arrowHead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#3b82f6" opacity="0.5" />
        </marker>
      </defs>

      <rect width="100" height="100" fill="url(#terrainGlow)" />
      <rect width="100" height="100" fill="url(#grid)" />

      {/* Indian side wash (west of border line) */}
      <polygon
        points={`0,0 ${BORDER_LINE.map((p) => `${p.x},${p.y}`).join(' ')} 0,100`}
        fill="#14b8a6"
        opacity="0.03"
      />

      {/* border roads */}
      {BORDER_ROADS.map((road) => (
        <g key={road.id}>
          <polyline
            points={road.points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#4a566f"
            strokeWidth="0.35"
            strokeDasharray="1.2 0.8"
          />
          <text x={road.points[0].x} y={road.points[0].y - 1.5} fontSize="2" fill="#4a566f" className="uppercase">
            {road.label}
          </text>
        </g>
      ))}

      {/* border reference line */}
      <polyline
        points={BORDER_LINE.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke="#ef4444"
        strokeWidth="0.4"
        strokeDasharray="1.5 1"
        opacity="0.55"
      />
      <text x={BORDER_LINE[0].x + 1.5} y={BORDER_LINE[0].y + 2} fontSize="1.8" fill="#ef4444" opacity="0.6">
        INTL BORDER (reference)
      </text>

      {/* sector zone labels */}
      {SECTORS.map((s) => (
        <text key={s.id} x={s.x + 6} y={s.y + 1} fontSize="2.1" fontWeight={700} fill="#33436b" className="uppercase tracking-widest">
          {s.id}
        </text>
      ))}

      {/* check posts */}
      {CHECK_POSTS.map((cp) => (
        <g key={cp.id}>
          <rect x={cp.x - 1} y={cp.y - 1} width="2" height="2" fill="#0d121b" stroke="#67738f" strokeWidth="0.25" />
          <text x={cp.x + 1.5} y={cp.y + 0.6} fontSize="1.7" fill="#67738f">
            {cp.name}
          </text>
        </g>
      ))}

      {/* virtual fences */}
      {fences.map((f) => (
        <g key={f.id} opacity={f.active ? 1 : 0.35}>
          <polygon
            points={f.points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill={f.active ? '#ef4444' : '#64748b'}
            fillOpacity="0.12"
            stroke={f.active ? '#ef4444' : '#64748b'}
            strokeWidth="0.3"
            strokeDasharray="0.8 0.5"
          />
          {showFenceLabels && (
            <text x={f.points[0].x} y={f.points[0].y - 0.8} fontSize="1.7" fill="#f87171" fontWeight={600}>
              {f.name}
            </text>
          )}
        </g>
      ))}

      {/* drawing-in-progress polygon */}
      {drawingPoints && drawingPoints.length > 0 && (
        <g>
          <polyline
            points={drawingPoints.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="0.35"
          />
          {drawingPoints.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="0.6" fill="#22d3ee" />
          ))}
        </g>
      )}

      {/* BOPs */}
      {BOPS.map((bop) => (
        <g key={bop.id}>
          <rect x={bop.x - 1.1} y={bop.y - 1.1} width="2.2" height="2.2" fill="#0d121b" stroke="#fbbf24" strokeWidth="0.3" transform={`rotate(45 ${bop.x} ${bop.y})`} />
          <text x={bop.x} y={bop.y - 2} fontSize="1.9" fill="#fbbf24" fontWeight={700} textAnchor="middle">
            {bop.name.replace('BOP ', '')}
          </text>
        </g>
      ))}

      {/* Cameras */}
      {cameras.map((cam) => {
        const selected = selectedCameraId === cam.id
        return (
          <g
            key={cam.id}
            transform={`translate(${cam.x} ${cam.y})`}
            onClick={(e) => {
              e.stopPropagation()
              onCameraClick?.(cam)
            }}
            className={onCameraClick ? 'cursor-pointer' : undefined}
          >
            {/* coverage cone */}
            <path
              d={coneArc(cam.headingDeg, 3.2, 55)}
              fill={STATUS_COLOR[cam.status]}
              opacity={cam.status === 'ONLINE' ? 0.1 : 0.04}
            />
            <circle r={selected ? 1.1 : 0.75} fill={STATUS_COLOR[cam.status]} stroke="#05070b" strokeWidth="0.25" />
            {selected && <circle r="1.9" fill="none" stroke={STATUS_COLOR[cam.status]} strokeWidth="0.25" opacity="0.6" />}
            {showCameraLabels && (
              <text y="-1.4" fontSize="1.5" fill="#8b98b3" textAnchor="middle" className="font-mono">
                {cam.id}
              </text>
            )}
          </g>
        )
      })}

      {/* QRT units */}
      {qrts.map((q) => (
        <g key={q.id} transform={`translate(${q.x} ${q.y})`}>
          <circle r="1.3" fill="#22c55e" opacity="0.25" />
          <circle r="0.7" fill="#22c55e" stroke="#05070b" strokeWidth="0.2" />
          <text y="-1.8" fontSize="1.6" fill="#4ade80" textAnchor="middle" fontWeight={700}>
            {q.id}
          </text>
        </g>
      ))}

      {/* Active incidents */}
      {incidents.map((inc) => (
        <g key={inc.id} transform={`translate(${inc.x} ${inc.y})`}>
          <circle r="2.4" fill={PRIORITY_COLOR[inc.priority]} opacity="0.18" className="animate-pulse-live" />
          <circle r="1" fill={PRIORITY_COLOR[inc.priority]} stroke="#05070b" strokeWidth="0.3" />
        </g>
      ))}
    </svg>
  )
}

function coneArc(headingDeg: number, radius: number, spreadDeg: number): string {
  const toRad = (d: number) => (d * Math.PI) / 180
  const a1 = toRad(headingDeg - spreadDeg / 2)
  const a2 = toRad(headingDeg + spreadDeg / 2)
  const x1 = Math.sin(a1) * radius
  const y1 = -Math.cos(a1) * radius
  const x2 = Math.sin(a2) * radius
  const y2 = -Math.cos(a2) * radius
  return `M0,0 L${x1},${y1} A${radius},${radius} 0 0 1 ${x2},${y2} Z`
}
