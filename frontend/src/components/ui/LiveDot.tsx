import { cn } from '@/utils/cn'

const COLOR: Record<string, string> = {
  secure: 'bg-status-secure text-status-secure',
  critical: 'bg-status-critical text-status-critical',
  high: 'bg-status-high text-status-high',
  medium: 'bg-status-medium text-status-medium',
  offline: 'bg-status-offline text-status-offline',
  brand: 'bg-brand-cyan text-brand-cyan',
}

export function LiveDot({ tone = 'secure', pulse = true, className }: { tone?: keyof typeof COLOR; pulse?: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-2 w-2 shrink-0 rounded-full', COLOR[tone], className)}>
      {pulse && <span className={cn('absolute inline-flex h-full w-full animate-pulse-live rounded-full', COLOR[tone])} />}
    </span>
  )
}
