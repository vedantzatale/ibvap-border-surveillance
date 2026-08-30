import { cn } from '@/utils/cn'

export function ConfidenceBar({ value, className }: { value: number; className?: string }) {
  const pct = Math.round(value * 100)
  const color = pct >= 90 ? 'bg-status-critical' : pct >= 75 ? 'bg-status-high' : pct >= 50 ? 'bg-status-medium' : 'bg-status-low'
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="h-1.5 w-full min-w-[60px] overflow-hidden rounded-full bg-base-700">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono-nums text-[11px] font-semibold text-ink-200">{pct}%</span>
    </div>
  )
}
