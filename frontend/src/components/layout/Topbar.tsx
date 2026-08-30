import { useNavigate } from 'react-router-dom'
import { Wifi, LogOut, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useCameraStore } from '@/store/cameraStore'
import { useNowClock } from '@/hooks/useNowClock'
import { formatClock, formatDate } from '@/utils/time'
import { LiveDot } from '@/components/ui/LiveDot'
import { Badge } from '@/components/ui/Badge'

const ROLE_LABEL: Record<string, string> = {
  command_operator: 'Command Operator',
  system_admin: 'System Administrator',
  field_officer: 'Field Officer',
}

export function Topbar() {
  const now = useNowClock()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const cameras = useCameraStore((s) => s.cameras)
  const edgeNodes = useCameraStore((s) => s.edgeNodes)
  const [menuOpen, setMenuOpen] = useState(false)

  const camerasOnline = cameras.filter((c) => c.status === 'ONLINE').length
  const edgesOnline = edgeNodes.filter((n) => n.status === 'ONLINE').length
  const health = Math.round(((camerasOnline / cameras.length) * 0.5 + (edgesOnline / edgeNodes.length) * 0.5) * 100)

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between border-b border-line-800 bg-base-900/80 px-5 backdrop-blur">
      <div className="flex items-center gap-5 text-[11px]">
        <div className="flex items-center gap-1.5">
          <LiveDot tone="secure" />
          <span className="uppercase tracking-widest text-ink-500">Network</span>
          <Wifi size={13} className="text-status-secure" />
        </div>
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="uppercase tracking-widest text-ink-500">Cameras</span>
          <span className="font-mono-nums font-semibold text-ink-100">{camerasOnline}/{cameras.length}</span>
        </div>
        <div className="hidden items-center gap-1.5 md:flex">
          <span className="uppercase tracking-widest text-ink-500">Edge Nodes</span>
          <span className="font-mono-nums font-semibold text-ink-100">{edgesOnline}/{edgeNodes.length}</span>
        </div>
        <div className="hidden items-center gap-1.5 lg:flex">
          <span className="uppercase tracking-widest text-ink-500">System Health</span>
          <Badge variant={health > 90 ? 'secure' : health > 75 ? 'medium' : 'critical'}>{health}%</Badge>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right leading-tight">
          <div className="font-mono-nums text-sm font-bold text-ink-100">{formatClock(now)}</div>
          <div className="text-[10px] uppercase tracking-widest text-ink-500">{formatDate(now)}</div>
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-md border border-line-800 bg-base-850 px-2.5 py-1.5 hover:border-line-600"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-base-950"
              style={{ backgroundColor: user?.avatarColor }}
            >
              {user?.name?.slice(0, 1)}
            </span>
            <span className="text-left leading-tight">
              <div className="text-[11.5px] font-semibold text-ink-100">{user?.name}</div>
              <div className="text-[9.5px] uppercase tracking-widest text-ink-500">{user ? ROLE_LABEL[user.role] : ''}</div>
            </span>
            <ChevronDown size={13} className="text-ink-500" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-11 z-20 w-44 rounded-md border border-line-700 bg-base-850 py-1 shadow-2xl">
              <div className="border-b border-line-800 px-3 py-2 text-[10.5px] text-ink-500">{user?.operatorId} · {user?.postedAt}</div>
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-ink-300 hover:bg-base-800 hover:text-status-critical"
              >
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
