import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Video,
  BellRing,
  MapPinned,
  ScanFace,
  BarChart3,
  ShieldCheck,
  Camera,
  Activity,
  Radio,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  adminOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Command Dashboard', icon: LayoutDashboard },
  { to: '/surveillance', label: 'Live Surveillance', icon: Video },
  { to: '/alerts', label: 'Alert Center', icon: BellRing },
  { to: '/gis', label: 'GIS / Virtual Fence', icon: MapPinned },
  { to: '/watchlist', label: 'FRS / ANPR Watchlist', icon: ScanFace },
  { to: '/evidence', label: 'Evidence Audit', icon: ShieldCheck },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/cameras', label: 'Camera Management', icon: Camera, adminOnly: true },
  { to: '/health', label: 'System Health', icon: Activity, adminOnly: true },
]

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'system_admin'

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-line-800 bg-base-925">
      <div className="flex items-center gap-2.5 border-b border-line-800 px-4 py-4">
        <div className="relative flex h-8 w-8 items-center justify-center rounded bg-brand-teal/15 border border-brand-teal/40">
          <Radio size={16} className="text-brand-cyan" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-extrabold tracking-wider text-ink-100">IBVAP</div>
          <div className="text-[9px] uppercase tracking-widest text-ink-500">Border Video Analytics</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'mb-0.5 flex items-center gap-2.5 rounded-md px-3 py-2 text-[12.5px] font-medium transition-colors',
                isActive ? 'bg-brand-teal/12 text-brand-cyan border-l-2 border-brand-teal pl-[10px]' : 'text-ink-400 hover:bg-base-800 hover:text-ink-100',
              )
            }
          >
            <item.icon size={15} className="shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line-800 px-3 py-3 text-[9.5px] leading-relaxed text-ink-600">
        DEMO MODE — AI inference, CCTV streams and ledger transactions are simulated.
      </div>
    </aside>
  )
}
