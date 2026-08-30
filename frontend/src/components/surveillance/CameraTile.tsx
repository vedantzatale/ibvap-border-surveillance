import { useEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { Wifi, WifiOff, Radio, Cpu } from 'lucide-react'
import type { Camera } from '@/types'
import type { DetectionOverlay } from '@/store/cameraStore'
import { useCameraStore } from '@/store/cameraStore'
import { drawScene } from './sceneRenderer'
import { useNowClock } from '@/hooks/useNowClock'
import { formatClock, formatDate } from '@/utils/time'
import { cn } from '@/utils/cn'

const OBJECT_BOX_COLOR: Record<string, string> = {
  Human: '#22d3ee',
  Vehicle: '#fbbf24',
  Group: '#f97316',
  Unknown: '#94a3b8',
}

export function CameraTile({ camera, className, large = false }: { camera: Camera; className?: string; large?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Select the raw (referentially stable) overlays array and derive per-camera
  // overlays in a memo — filtering inside the zustand selector itself returns a
  // new array on every call, which trips React's useSyncExternalStore tearing
  // check and causes an infinite render loop across a wall of camera tiles.
  const allOverlays = useCameraStore((s) => s.overlays)
  const overlays = useMemo(() => allOverlays.filter((o) => o.cameraId === camera.id), [allOverlays, camera.id])
  const overlaysRef = useRef<DetectionOverlay[]>(overlays)
  useEffect(() => {
    overlaysRef.current = overlays
  }, [overlays])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let running = camera.status === 'ONLINE'

    function resize() {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
    }
    resize()
    window.addEventListener('resize', resize)

    let last = 0
    function loop(t: number) {
      raf = requestAnimationFrame(loop)
      if (!running) return
      if (t - last < 66) return // ~15fps, keeps a full camera wall cheap
      last = t
      const c = canvasRef.current
      if (!c || !ctx) return
      const w = c.width
      const h = c.height
      drawScene(ctx, w, h, camera.id, camera.scene, t)

      for (const ov of overlaysRef.current) {
        const x = (ov.box.x / 100) * w
        const y = (ov.box.y / 100) * h
        const bw = (ov.box.w / 100) * w
        const bh = (ov.box.h / 100) * h
        const color = OBJECT_BOX_COLOR[ov.objectType] ?? '#94a3b8'
        ctx.strokeStyle = color
        ctx.lineWidth = Math.max(1, w * 0.004)
        ctx.strokeRect(x, y, bw, bh)
        const label = `${ov.label} ${Math.round(ov.confidence * 100)}%`
        ctx.font = `${Math.max(9, w * 0.028)}px 'JetBrains Mono', monospace`
        const padding = 3
        const textW = ctx.measureText(label).width
        ctx.fillStyle = color
        ctx.fillRect(x, y - (w * 0.028 + padding * 2), textW + padding * 2, w * 0.028 + padding * 2)
        ctx.fillStyle = '#05070b'
        ctx.fillText(label, x + padding, y - padding - 2)
        if (ov.plate) {
          ctx.fillStyle = color
          ctx.font = `bold ${Math.max(9, w * 0.026)}px monospace`
          ctx.fillText(ov.plate, x, y + bh + w * 0.03)
        }
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [camera.id, camera.scene, camera.status])

  const online = camera.status === 'ONLINE'
  const now = useNowClock(1000)

  return (
    <div className={cn('group relative overflow-hidden rounded-md border border-line-800 bg-black', className)}>
      <canvas ref={canvasRef} className="h-full w-full" />

      {!online && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-base-950/90 text-center">
          <WifiOff size={large ? 26 : 18} className="text-status-critical" />
          <div className="text-[11px] font-bold uppercase tracking-widest text-status-critical">Signal Lost</div>
          <div className="text-[10px] text-ink-600">Last heartbeat 48s ago</div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2">
        <div className="flex items-start justify-between">
          <div className="rounded bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-100 backdrop-blur-sm">
            {camera.id} <span className="text-ink-400">· {camera.bop}</span>
          </div>
          <div className="flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 backdrop-blur-sm">
            {online && <span className="h-1.5 w-1.5 animate-blink-rec rounded-full bg-status-critical" />}
            <span className="font-mono text-[9px] text-ink-300">{online ? 'REC' : 'OFF'}</span>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex flex-wrap gap-1">
            <Chip icon={online ? Wifi : WifiOff} tone={online ? 'secure' : 'critical'}>{camera.fps} FPS</Chip>
            <Chip icon={Radio} tone={online ? 'secure' : 'offline'}>{camera.latencyMs}ms</Chip>
            {camera.aiEnabled && <Chip icon={Cpu} tone={online ? 'brand' : 'offline'}>AI {online ? 'ACTIVE' : 'IDLE'}</Chip>}
          </div>
          <div className="rounded bg-black/55 px-1.5 py-0.5 font-mono text-[9px] text-ink-400 backdrop-blur-sm">
            {formatDate(now)} {formatClock(now)}
          </div>
        </div>
      </div>
    </div>
  )
}

function Chip({ icon: Icon, tone, children }: { icon: typeof Wifi; tone: 'secure' | 'critical' | 'offline' | 'brand'; children: ReactNode }) {
  const color = { secure: 'text-status-secure', critical: 'text-status-critical', offline: 'text-ink-600', brand: 'text-brand-cyan' }[tone]
  return (
    <span className="flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[9px] backdrop-blur-sm">
      <Icon size={9} className={color} />
      <span className="text-ink-300">{children}</span>
    </span>
  )
}
