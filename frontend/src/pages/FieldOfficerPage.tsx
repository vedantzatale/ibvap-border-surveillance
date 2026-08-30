import { MapPin, Clock, Video, CheckCircle2, Navigation, Flag, ShieldAlert } from 'lucide-react'
import { useIncidentStore } from '@/store/incidentStore'
import { Badge, priorityToVariant } from '@/components/ui/Badge'
import { ConfidenceBar } from '@/components/ui/ConfidenceBar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { formatTimeOnly } from '@/utils/time'

export default function FieldOfficerPage() {
  const incidents = useIncidentStore((s) => s.incidents)
  const { qrtAcknowledge, qrtArrived, resolveIncident } = useIncidentStore()

  const active = incidents
    .filter((i) => i.qrt && i.status === 'QRT_DISPATCHED')
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]

  const recentlyResolved = incidents
    .filter((i) => i.status === 'RESOLVED' && i.qrt)
    .sort((a, b) => +new Date(b.resolvedAt ?? 0) - +new Date(a.resolvedAt ?? 0))
    .slice(0, 3)

  if (!active) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-2 rounded-lg border border-line-800 bg-base-850 py-12 text-center">
          <ShieldAlert size={28} className="text-ink-600" />
          <p className="text-sm font-semibold text-ink-300">No Active Dispatch</p>
          <p className="max-w-xs text-[11.5px] text-ink-500">
            You'll be notified here the moment Command Center dispatches your unit to an incident.
          </p>
        </div>
        {recentlyResolved.length > 0 && <ResolvedList items={recentlyResolved} />}
      </div>
    )
  }

  const qrt = active.qrt!
  const canAck = !qrt.acknowledgedAt
  const canArrive = Boolean(qrt.acknowledgedAt) && qrt.status !== 'ARRIVED'
  const canResolve = qrt.status === 'ARRIVED'

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-status-critical/40 bg-status-critical/[0.08] p-4">
        <div className="flex items-center justify-between">
          <Badge variant={priorityToVariant('CRITICAL')}>ACTIVE INCIDENT</Badge>
          <span className="font-mono text-[10px] text-ink-500">{active.id}</span>
        </div>
        <h1 className="mt-2 text-lg font-extrabold text-ink-100">{active.threat}</h1>
        <div className="mt-2 space-y-1.5 text-[12.5px] text-ink-300">
          <div className="flex items-center gap-2"><MapPin size={13} className="text-ink-500" /> {active.sector} — {active.bop}</div>
          <div className="flex items-center gap-2"><Video size={13} className="text-ink-500" /> {active.cameraId}</div>
          <div className="flex items-center gap-2"><Clock size={13} className="text-ink-500" /> {formatTimeOnly(active.createdAt)}</div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-md bg-base-900/60 p-2.5">
            <div className="text-[10px] uppercase tracking-widest text-ink-500">Distance</div>
            <div className="font-mono-nums text-lg font-bold text-ink-100">{qrt.distanceKm} km</div>
          </div>
          <div className="rounded-md bg-base-900/60 p-2.5">
            <div className="text-[10px] uppercase tracking-widest text-ink-500">Target</div>
            <div className="text-lg font-bold text-ink-100">{active.objectType}</div>
          </div>
        </div>
        <div className="mt-3">
          <div className="mb-1 text-[10px] uppercase tracking-widest text-ink-500">AI Confidence</div>
          <ConfidenceBar value={active.confidence} />
        </div>
        <div className="mt-3 text-center">
          <Badge variant="medium">{qrt.status.replace('_', ' ')}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <Button size="lg" variant={canAck ? 'primary' : 'subtle'} disabled={!canAck} onClick={() => qrtAcknowledge(active.id)}>
          <Navigation size={15} /> Acknowledge
        </Button>
        <Button size="lg" variant={canArrive ? 'warning' : 'subtle'} disabled={!canArrive} onClick={() => qrtArrived(active.id)}>
          <Flag size={15} /> Arrived on Site
        </Button>
        <Button size="lg" variant={canResolve ? 'success' : 'subtle'} disabled={!canResolve} onClick={() => resolveIncident(active.id)}>
          <CheckCircle2 size={15} /> Mark Resolved
        </Button>
      </div>

      {recentlyResolved.length > 0 && <ResolvedList items={recentlyResolved} />}
    </div>
  )
}

function ResolvedList({ items }: { items: ReturnType<typeof useIncidentStore.getState>['incidents'] }) {
  return (
    <Card>
      <CardContent className="space-y-2">
        <div className="text-[10.5px] font-bold uppercase tracking-widest text-ink-500">Recently Resolved</div>
        {items.map((i) => (
          <div key={i.id} className="flex items-center justify-between rounded-md border border-line-800 bg-base-900 px-2.5 py-2 text-[11.5px]">
            <span className="text-ink-300">{i.threat}</span>
            <Badge variant="secure">RESOLVED</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
