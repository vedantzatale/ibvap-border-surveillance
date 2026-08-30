import { Truck, MapPin } from 'lucide-react'
import type { QRTUnit } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { useNowClock } from '@/hooks/useNowClock'
import { formatEta } from '@/utils/time'

const STATUS_VARIANT: Record<QRTUnit['status'], 'medium' | 'secure' | 'brand' | 'neutral'> = {
  DISPATCHED: 'medium',
  EN_ROUTE: 'medium',
  ARRIVED: 'brand',
  RESOLVED: 'secure',
}

export function QRTCard({ qrt }: { qrt: QRTUnit }) {
  const now = useNowClock(1000)
  const elapsedSec = (now.getTime() - new Date(qrt.dispatchedAt).getTime()) / 1000
  const remaining = qrt.status === 'EN_ROUTE' ? Math.max(0, qrt.etaSeconds - elapsedSec) : 0

  return (
    <div className="rounded-lg border border-status-secure/30 bg-status-secure/[0.06] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck size={16} className="text-status-secure" />
          <span className="text-sm font-extrabold tracking-wider text-ink-100">{qrt.id}</span>
        </div>
        <Badge variant={STATUS_VARIANT[qrt.status]}>{qrt.status.replace('_', ' ')}</Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-ink-500 flex items-center gap-1"><MapPin size={10} /> Distance</div>
          <div className="font-mono-nums font-bold text-ink-100">{qrt.distanceKm} km</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-widest text-ink-500">ETA</div>
          <div className="font-mono-nums font-bold text-ink-100">
            {qrt.status === 'EN_ROUTE' ? formatEta(remaining) : qrt.status === 'DISPATCHED' ? formatEta(qrt.etaSeconds) : '—'}
          </div>
        </div>
      </div>
    </div>
  )
}
