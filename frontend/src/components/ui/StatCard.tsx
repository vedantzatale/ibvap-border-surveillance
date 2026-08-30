import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'default',
  sub,
}: {
  label: string
  value: ReactNode
  icon?: LucideIcon
  tone?: 'default' | 'critical' | 'secure' | 'medium'
  sub?: string
}) {
  const toneColor = {
    default: 'text-ink-100',
    critical: 'text-status-critical',
    secure: 'text-status-secure',
    medium: 'text-status-medium',
  }[tone]
  return (
    <div className="flex flex-1 min-w-[130px] items-center gap-3 border-r border-line-800 px-4 py-2.5 last:border-r-0">
      {Icon && <Icon size={16} className={cn('shrink-0', toneColor)} />}
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-ink-500">{label}</div>
        <div className={cn('font-mono-nums text-lg font-bold leading-tight', toneColor)}>{value}</div>
        {sub && <div className="text-[10px] text-ink-500">{sub}</div>}
      </div>
    </div>
  )
}
