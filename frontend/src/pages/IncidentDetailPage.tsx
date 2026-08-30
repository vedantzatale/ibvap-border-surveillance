import type { ReactNode } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, Video, CheckCircle2, Send, XCircle, TrendingUp, X } from 'lucide-react'
import { useIncidentStore } from '@/store/incidentStore'
import { useAlertStore } from '@/store/alertStore'
import { useCameraStore } from '@/store/cameraStore'
import { CameraTile } from '@/components/surveillance/CameraTile'
import { IncidentTimeline } from '@/components/incident/IncidentTimeline'
import { QRTCard } from '@/components/incident/QRTCard'
import { Badge, priorityToVariant, statusToVariant } from '@/components/ui/Badge'
import { ConfidenceBar } from '@/components/ui/ConfidenceBar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatTimeOnly } from '@/utils/time'

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const incident = useIncidentStore((s) => s.incidents.find((i) => i.id === id))
  const alert = useAlertStore((s) => s.alerts.find((a) => a.id === id))
  const camera = useCameraStore((s) => s.cameras.find((c) => c.id === incident?.cameraId))
  const { verifyThreat, dispatchQRT, markFalsePositive, escalate, resolveIncident } = useIncidentStore()

  if (!incident) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-ink-500">
        <p className="text-sm">Incident not found.</p>
        <Button variant="outline" onClick={() => navigate('/alerts')}>Back to Alert Center</Button>
      </div>
    )
  }

  const canVerify = incident.status === 'UNVERIFIED'
  const canDispatch = ['UNVERIFIED', 'VERIFIED'].includes(incident.status) && !incident.qrt
  const canResolve = incident.status === 'QRT_DISPATCHED' || incident.status === 'VERIFIED'
  const closed = incident.status === 'RESOLVED' || incident.status === 'FALSE_POSITIVE'

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <Link to="/alerts" className="inline-flex items-center gap-1.5 text-[11px] text-ink-500 hover:text-ink-200">
        <ArrowLeft size={13} /> Back to Alert Center
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line-800 bg-base-850 p-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant={priorityToVariant(alert?.priority ?? 'LOW')}>{alert?.priority}</Badge>
            <Badge variant={statusToVariant(incident.status)}>{incident.status.replace('_', ' ')}</Badge>
          </div>
          <h1 className="mt-1.5 text-lg font-extrabold text-ink-100">{incident.threat}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-400">
            <span className="font-mono text-ink-500">INCIDENT #{incident.id}</span>
            <span className="flex items-center gap-1"><MapPin size={12} /> {incident.sector} / {incident.bop}</span>
            <span className="flex items-center gap-1"><Clock size={12} /> {formatTimeOnly(incident.createdAt)}</span>
            <span className="flex items-center gap-1"><Video size={12} /> {incident.cameraId}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-ink-500">Threat Confidence</div>
          <ConfidenceBar value={incident.confidence} className="mt-1 w-40" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Evidence — {incident.cameraId}</CardTitle></CardHeader>
            <CardContent className="p-3">
              {camera ? <CameraTile camera={camera} className="aspect-video" large /> : <div className="text-xs text-ink-600">Camera unavailable.</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Incident Timeline</CardTitle></CardHeader>
            <CardContent>
              <IncidentTimeline entries={incident.timeline} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>AI Analysis</CardTitle></CardHeader>
            <CardContent className="space-y-2.5 text-[12.5px]">
              <Row label="Object" value={incident.objectType} />
              <Row label="Detection" value={<ConfidenceBar value={incident.confidence} className="w-28" />} />
              <Row label="Tracking" value={<span className="text-status-secure">Active</span>} />
              <Row label="Fence Crossing" value={incident.fenceCrossing === 'CONFIRMED' ? <span className="font-bold text-status-critical">CONFIRMED</span> : 'N/A'} />
              <Row label="FRS" value={incident.frsStatus} />
              <Row label="ANPR" value={incident.anprStatus} />
              <Row label="Behavior" value={incident.behavior} />
              <div className="mt-1 rounded-md border border-line-700 bg-base-900 px-3 py-2 text-center">
                <div className="text-[10px] uppercase tracking-widest text-ink-500">Threat Classification</div>
                <div className="mt-0.5 text-sm font-extrabold text-status-critical">{incident.threatClassification}</div>
              </div>
            </CardContent>
          </Card>

          {incident.qrt && <QRTCard qrt={incident.qrt} />}

          <Card>
            <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button variant="success" disabled={!canVerify} onClick={() => verifyThreat(incident.id)}>
                <CheckCircle2 size={14} /> Verify Threat
              </Button>
              <Button variant="primary" disabled={!canDispatch} onClick={() => dispatchQRT(incident.id)}>
                <Send size={14} /> Dispatch QRT
              </Button>
              <Button variant="outline" disabled={closed} onClick={() => markFalsePositive(incident.id)}>
                <X size={14} /> Mark False Positive
              </Button>
              <Button variant="warning" disabled={closed} onClick={() => escalate(incident.id)}>
                <TrendingUp size={14} /> Escalate
              </Button>
              <Button variant="destructive" disabled={!canResolve} onClick={() => resolveIncident(incident.id)}>
                <XCircle size={14} /> Close Incident
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line-800/70 pb-2 last:border-0 last:pb-0">
      <span className="shrink-0 text-[10.5px] uppercase tracking-widest text-ink-500">{label}</span>
      <span className="text-right font-medium text-ink-200">{value}</span>
    </div>
  )
}
