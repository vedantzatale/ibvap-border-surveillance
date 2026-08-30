import { AlertTriangle, ShieldAlert, Info, CheckCircle2, X } from 'lucide-react'
import { useToastStore } from '@/store/toastStore'
import type { ToastKind } from '@/store/toastStore'
import { cn } from '@/utils/cn'

const STYLE: Record<ToastKind, { icon: typeof AlertTriangle; border: string; iconColor: string }> = {
  critical: { icon: ShieldAlert, border: 'border-status-critical/50', iconColor: 'text-status-critical' },
  high: { icon: AlertTriangle, border: 'border-status-high/50', iconColor: 'text-status-high' },
  medium: { icon: AlertTriangle, border: 'border-status-medium/50', iconColor: 'text-status-medium' },
  info: { icon: Info, border: 'border-status-low/50', iconColor: 'text-status-low' },
  success: { icon: CheckCircle2, border: 'border-status-secure/50', iconColor: 'text-status-secure' },
}

export function ToastViewport() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2">
      {toasts.map((t) => {
        const s = STYLE[t.kind]
        const Icon = s.icon
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto animate-toast-in glass-panel rounded-md border px-3 py-2.5 shadow-xl',
              s.border,
            )}
          >
            <div className="flex items-start gap-2.5">
              <Icon size={16} className={cn('mt-0.5 shrink-0', s.iconColor)} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold uppercase tracking-wide text-ink-100">{t.title}</div>
                {t.message && <div className="mt-0.5 text-[11px] text-ink-400">{t.message}</div>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-ink-600 hover:text-ink-200" aria-label="Dismiss">
                <X size={14} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
