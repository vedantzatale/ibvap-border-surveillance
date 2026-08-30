import { Outlet, useNavigate } from 'react-router-dom'
import { Radio, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNowClock } from '@/hooks/useNowClock'
import { formatClock } from '@/utils/time'
import { LiveDot } from '@/components/ui/LiveDot'

export function FieldLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const now = useNowClock()

  return (
    <div className="min-h-screen bg-base-950 text-ink-200">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line-800 bg-base-925/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <Radio size={17} className="text-brand-cyan" />
          <div className="leading-tight">
            <div className="text-[13px] font-extrabold tracking-wider text-ink-100">IBVAP FIELD</div>
            <div className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-ink-500">
              <LiveDot tone="secure" pulse={false} /> {user?.name} · {user?.rank}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-nums text-xs font-bold text-ink-300">{formatClock(now)}</span>
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="text-ink-500 hover:text-status-critical"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-4">
        <Outlet />
      </main>
    </div>
  )
}
