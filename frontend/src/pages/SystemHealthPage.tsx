import { useMemo } from 'react'
import { Server, Database, Cpu, Radio, ShieldCheck, Bell, Camera as CameraIcon, ServerCog } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCameraStore } from '@/store/cameraStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LiveDot } from '@/components/ui/LiveDot'
import type { ServiceHealth, ServiceName } from '@/types'

const SERVICES: { name: ServiceName; icon: LucideIcon }[] = [
  { name: 'Central API', icon: Server },
  { name: 'Database', icon: Database },
  { name: 'AI Inference', icon: Cpu },
  { name: 'Event Stream', icon: Radio },
  { name: 'Blockchain Ledger', icon: ShieldCheck },
  { name: 'Notification Service', icon: Bell },
]

export default function SystemHealthPage() {
  const cameras = useCameraStore((s) => s.cameras)
  const edgeNodes = useCameraStore((s) => s.edgeNodes)
  const camerasOnline = cameras.filter((c) => c.status === 'ONLINE').length
  const edgesOnline = edgeNodes.filter((n) => n.status === 'ONLINE').length

  const services: ServiceHealth[] = useMemo(
    () => SERVICES.map((s) => ({ name: s.name, status: 'ONLINE', latencyMs: 8 + Math.floor(Math.random() * 40) })),
    [],
  )

  const avgCpu = Math.round(edgeNodes.reduce((s, n) => s + n.cpuLoad, 0) / edgeNodes.length)
  const avgGpu = Math.round(edgeNodes.reduce((s, n) => s + n.gpuLoad, 0) / edgeNodes.length)
  const avgStorage = Math.round(edgeNodes.reduce((s, n) => s + n.storageUsedPct, 0) / edgeNodes.length)

  return (
    <div className="space-y-3 p-4">
      <h1 className="text-sm font-bold uppercase tracking-widest text-ink-200">System Health Monitoring</h1>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {services.map((s) => {
          const Icon = SERVICES.find((x) => x.name === s.name)!.icon
          return (
            <Card key={s.name}>
              <CardContent className="flex flex-col items-center gap-1.5 py-4 text-center">
                <Icon size={18} className="text-status-secure" />
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-300">{s.name}</div>
                <div className="flex items-center gap-1"><LiveDot tone="secure" /><span className="text-[10px] font-bold text-status-secure">{s.status}</span></div>
                <div className="font-mono-nums text-[10px] text-ink-600">{s.latencyMs}ms</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Edge Nodes</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <ServerCog size={24} className="text-brand-cyan" />
              <div>
                <div className="font-mono-nums text-2xl font-extrabold text-ink-100">{edgesOnline}/{edgeNodes.length}</div>
                <div className="text-[10.5px] uppercase tracking-widest text-ink-500">Online</div>
              </div>
              <Badge className="ml-auto" variant={edgesOnline === edgeNodes.length ? 'secure' : 'medium'}>
                {Math.round((edgesOnline / edgeNodes.length) * 100)}% Healthy
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Cameras</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <CameraIcon size={24} className="text-brand-cyan" />
              <div>
                <div className="font-mono-nums text-2xl font-extrabold text-ink-100">{camerasOnline}/{cameras.length}</div>
                <div className="text-[10.5px] uppercase tracking-widest text-ink-500">Online</div>
              </div>
              <Badge className="ml-auto" variant={camerasOnline === cameras.length ? 'secure' : 'medium'}>
                {Math.round((camerasOnline / cameras.length) * 100)}% Healthy
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Edge Compute Load (fleet average)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UsageBar label="CPU Load" value={avgCpu} />
          <UsageBar label="GPU Load (Inference)" value={avgGpu} />
          <UsageBar label="Storage Used" value={avgStorage} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Edge Node Roster</CardTitle></CardHeader>
        <CardContent className="max-h-72 overflow-y-auto p-0">
          <table className="w-full text-left text-[11.5px]">
            <thead className="sticky top-0 bg-base-900 text-[10px] uppercase tracking-widest text-ink-500">
              <tr><th className="px-3 py-2">Node</th><th className="px-3 py-2">BOP</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">CPU</th><th className="px-3 py-2">GPU</th><th className="px-3 py-2">Storage</th></tr>
            </thead>
            <tbody className="divide-y divide-line-800">
              {edgeNodes.map((n) => (
                <tr key={n.id}>
                  <td className="px-3 py-2 font-mono font-semibold text-ink-100">{n.id}</td>
                  <td className="px-3 py-2 text-ink-400">{n.bop}</td>
                  <td className="px-3 py-2"><Badge variant={n.status === 'ONLINE' ? 'secure' : 'critical'}>{n.status}</Badge></td>
                  <td className="px-3 py-2 font-mono-nums text-ink-300">{n.cpuLoad}%</td>
                  <td className="px-3 py-2 font-mono-nums text-ink-300">{n.gpuLoad}%</td>
                  <td className="px-3 py-2 font-mono-nums text-ink-300">{n.storageUsedPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

function UsageBar({ label, value }: { label: string; value: number }) {
  const color = value > 85 ? 'bg-status-critical' : value > 65 ? 'bg-status-medium' : 'bg-status-secure'
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[10.5px] uppercase tracking-widest text-ink-500">
        <span>{label}</span><span className="font-mono-nums text-ink-300">{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-base-700">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
