import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useAlertStore } from '@/store/alertStore'
import { AlertCard } from '@/components/alerts/AlertCard'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import type { AlertPriority, AlertStatus } from '@/types'

type FilterKey = 'ALL' | AlertPriority | Extract<AlertStatus, 'UNVERIFIED' | 'VERIFIED' | 'RESOLVED'>

const FILTERS: FilterKey[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED', 'VERIFIED', 'RESOLVED']

export default function AlertCenterPage() {
  const alerts = useAlertStore((s) => s.alerts)
  const [filter, setFilter] = useState<FilterKey>('ALL')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    let list = [...alerts]
    if (filter !== 'ALL') {
      list = list.filter((a) => a.priority === filter || a.status === filter)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((a) =>
        [a.id, a.cameraId, a.sector, a.event.plateNumber, a.objectType, a.title].some((v) => v?.toLowerCase().includes(q)),
      )
    }
    return list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }, [alerts, filter, query])

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-2 text-sm font-bold uppercase tracking-widest text-ink-200">Alert Center</h1>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-500" />
          <Input
            placeholder="Search event ID, camera, sector, plate…"
            className="w-72 pl-7"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="ml-auto text-[11px] text-ink-500">{filtered.length} alerts</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? 'primary' : 'subtle'}
            onClick={() => setFilter(f)}
            className={cn('normal-case', filter !== f && 'text-ink-400')}
          >
            {f.replace('_', ' ')}
          </Button>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-1 gap-2 overflow-y-auto pb-4 lg:grid-cols-2 2xl:grid-cols-3">
        {filtered.length === 0 && (
          <div className="col-span-full py-10 text-center text-xs text-ink-600">No alerts match this filter.</div>
        )}
        {filtered.map((a) => (
          <AlertCard key={a.id} alert={a} />
        ))}
      </div>
    </div>
  )
}
