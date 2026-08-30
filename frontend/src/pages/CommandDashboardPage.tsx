import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, ServerCog, ShieldAlert, Activity, Gauge, Radio } from 'lucide-react'
import { CommandMap } from '@/components/map/CommandMap'
import type { IncidentMarker, QrtMarker } from '@/components/map/CommandMap'
import { AlertCard } from '@/components/alerts/AlertCard'
import { StatCard } from '@/components/ui/StatCard'
import { CardTitle } from '@/components/ui/Card'
import { useCameraStore } from '@/store/cameraStore'
import { useAlertStore } from '@/store/alertStore'
import { useIncidentStore } from '@/store/incidentStore'
import { useFenceStore } from '@/store/fenceStore'

function isToday(iso: string): boolean {
  const d = new Date(iso)
  const n = new Date()
  return d.toDateString() === n.toDateString()
}

export default function CommandDashboardPage() {
  const navigate = useNavigate()
  const cameras = useCameraStore((s) => s.cameras)
  const edgeNodes = useCameraStore((s) => s.edgeNodes)
  const alerts = useAlertStore((s) => s.alerts)
  const incidents = useIncidentStore((s) => s.incidents)
  const fences = useFenceStore((s) => s.fences)

  const camerasOnline = cameras.filter((c) => c.status === 'ONLINE').length
  const edgesOnline = edgeNodes.filter((n) => n.status === 'ONLINE').length

  const alertsToday = useMemo(() => alerts.filter((a) => isToday(a.createdAt)), [alerts])
  const criticalToday = alertsToday.filter((a) => a.priority === 'CRITICAL').length
  const activeIncidents = incidents.filter((i) => !['RESOLVED', 'FALSE_POSITIVE'].includes(i.status))
  const avgConfidence = alertsToday.length
    ? Math.round((alertsToday.reduce((s, a) => s + a.confidence, 0) / alertsToday.length) * 100)
    : 0
  const networkHealth = Math.round(((camerasOnline / cameras.length) * 0.5 + (edgesOnline / edgeNodes.length) * 0.5) * 100)

  const feedAlerts = useMemo(() => [...alerts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 14), [alerts])

  const incidentMarkers: IncidentMarker[] = useMemo(
    () =>
      activeIncidents.map((inc) => {
        const cam = cameras.find((c) => c.id === inc.cameraId)
        return { id: inc.id, x: cam?.x ?? 50, y: cam?.y ?? 50, priority: inc.confidence > 0.9 ? 'CRITICAL' : 'HIGH' }
      }),
    [activeIncidents, cameras],
  )

  const qrtMarkers: QrtMarker[] = useMemo(() => {
    return incidents
      .filter((i) => i.qrt && i.qrt.status === 'EN_ROUTE')
      .map((i) => {
        const cam = cameras.find((c) => c.id === i.cameraId)
        return { id: i.qrt!.id, x: (cam?.x ?? 50) + 3, y: (cam?.y ?? 50) + 2 }
      })
  }, [incidents, cameras])

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 xl:grid-cols-[1fr_360px]">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-line-800 bg-base-900">
          <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-md border border-line-800 bg-base-900/85 px-2.5 py-1.5 text-[10.5px] uppercase tracking-widest text-ink-400 backdrop-blur">
            <Radio size={12} className="text-brand-cyan" /> Sector Command Overview — Fictional Border Sectors
          </div>
          <CommandMap
            cameras={cameras}
            fences={fences.filter((f) => f.active)}
            incidents={incidentMarkers}
            qrts={qrtMarkers}
            showFenceLabels={false}
            showCameraLabels={false}
            onCameraClick={() => navigate('/surveillance')}
          />
          <div className="absolute bottom-3 left-3 z-10 flex gap-3 rounded-md border border-line-800 bg-base-900/85 px-3 py-1.5 text-[10px] text-ink-400 backdrop-blur">
            <LegendDot color="#22c55e" label="Camera Online" />
            <LegendDot color="#ef4444" label="Camera Offline" />
            <LegendDot color="#fbbf24" label="BOP" />
            <LegendDot color="#22c55e" label="QRT Unit" />
          </div>
        </div>

        <div className="flex min-h-0 flex-col rounded-lg border border-line-800 bg-base-850">
          <div className="flex items-center justify-between border-b border-line-800 px-4 py-3">
            <CardTitle>Live Alert Feed</CardTitle>
            <span className="rounded-full bg-status-critical/15 px-2 py-0.5 text-[10px] font-bold text-status-critical">
              {criticalToday} CRITICAL
            </span>
          </div>
          <div className="flex-1 divide-y divide-line-800 overflow-y-auto">
            {feedAlerts.length === 0 && (
              <div className="p-6 text-center text-xs text-ink-600">No alerts yet — start the demo simulation to generate live events.</div>
            )}
            {feedAlerts.map((a) => (
              <AlertCard key={a.id} alert={a} compact />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap divide-x divide-line-800 rounded-lg border border-line-800 bg-base-850">
        <StatCard label="Active Cameras" value={cameras.length} icon={Camera} />
        <StatCard label="Online Edge Nodes" value={`${edgesOnline}/${edgeNodes.length}`} icon={ServerCog} tone={edgesOnline === edgeNodes.length ? 'secure' : 'medium'} />
        <StatCard label="Active Incidents" value={activeIncidents.length} icon={ShieldAlert} tone={activeIncidents.length > 0 ? 'critical' : 'secure'} />
        <StatCard label="Alerts Today" value={alertsToday.length} icon={Activity} />
        <StatCard label="Critical Alerts" value={criticalToday} icon={ShieldAlert} tone="critical" />
        <StatCard label="Detection Confidence" value={`${avgConfidence || 93}%`} icon={Gauge} tone="secure" />
        <StatCard label="Network Health" value={`${networkHealth}%`} icon={Radio} tone={networkHealth > 85 ? 'secure' : 'medium'} />
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
