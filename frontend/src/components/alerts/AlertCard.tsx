import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { Alert } from '@/types'
import { Badge, priorityToVariant, statusToVariant } from '@/components/ui/Badge'
import { ConfidenceBar } from '@/components/ui/ConfidenceBar'
import { Button } from '@/components/ui/Button'
import { formatRelative } from '@/utils/time'
import { useNowClock } from '@/hooks/useNowClock'
import { cn } from '@/utils/cn'

const PRIORITY_BORDER: Record<string, string> = {
  CRITICAL: 'border-l-status-critical',
  HIGH: 'border-l-status-high',
  MEDIUM: 'border-l-status-medium',
  LOW: 'border-l-status-low',
}

export function AlertCard({ alert, compact = false }: { alert: Alert; compact?: boolean }) {
  const navigate = useNavigate()
  const now = useNowClock(1000)

  return (
    <div className={cn('border-l-2 bg-base-850 px-3 py-2.5 transition-colors hover:bg-base-800', PRIORITY_BORDER[alert.priority])}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Badge variant={priorityToVariant(alert.priority)}>{alert.priority}</Badge>
            {alert.watchlistMatch && <Badge variant="brand">Watchlist</Badge>}
          </div>
          <div className="mt-1 truncate text-[13px] font-bold text-ink-100">{alert.title}</div>
          <div className="mt-0.5 text-[11px] text-ink-500">
            {alert.sector} / {alert.cameraId} · {alert.objectType}
            {alert.event.plateNumber ? ` · ${alert.event.plateNumber}` : ''}
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-[10px] text-ink-600">{formatRelative(alert.createdAt, now.getTime())}</span>
      </div>

      {!compact && (
        <div className="mt-2 flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-widest text-ink-600">Confidence</span>
          <ConfidenceBar value={alert.confidence} className="max-w-[140px]" />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between">
        <Badge variant={statusToVariant(alert.status)}>{alert.status.replace('_', ' ')}</Badge>
        <Button
          variant="ghost"
          size="sm"
          className="normal-case tracking-normal"
          onClick={() => navigate(`/incidents/${alert.incidentId ?? alert.id}`)}
        >
          View Incident <ArrowRight size={12} />
        </Button>
      </div>
    </div>
  )
}
