import { useState } from 'react'
import { Plus, Power, VideoOff, Video, Search } from 'lucide-react'
import { useCameraStore } from '@/store/cameraStore'
import { simulationEngine } from '@/services/simulationEngine'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Dialog } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Input'
import { BOPS } from '@/data/geo'
import { formatRelative } from '@/utils/time'
import { useNowClock } from '@/hooks/useNowClock'

export default function CameraManagementPage() {
  const cameras = useCameraStore((s) => s.cameras)
  const { setCameraStatus, addCamera } = useCameraStore()
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const now = useNowClock(5000)

  const filtered = cameras.filter((c) => `${c.id} ${c.bop} ${c.sector}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-2 text-sm font-bold uppercase tracking-widest text-ink-200">Camera Management</h1>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-500" />
          <Input placeholder="Search cameras" className="w-56 pl-7" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Button size="sm" className="ml-auto" onClick={() => setAddOpen(true)}><Plus size={13} /> Add Camera</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line-800">
        <table className="w-full min-w-[900px] text-left text-[12px]">
          <thead className="bg-base-900 text-[10px] uppercase tracking-widest text-ink-500">
            <tr>
              <th className="px-3 py-2">Camera ID</th><th className="px-3 py-2">BOP</th><th className="px-3 py-2">Protocol</th>
              <th className="px-3 py-2">Status</th><th className="px-3 py-2">FPS</th><th className="px-3 py-2">Latency</th>
              <th className="px-3 py-2">Edge Node</th><th className="px-3 py-2">Last Seen</th><th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-800 bg-base-850">
            {filtered.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-2 font-mono font-semibold text-ink-100">{c.id}</td>
                <td className="px-3 py-2 text-ink-300">{c.bop}</td>
                <td className="px-3 py-2 text-ink-400">{c.protocol}</td>
                <td className="px-3 py-2"><Badge variant={c.status === 'ONLINE' ? 'secure' : 'critical'}>{c.status}</Badge></td>
                <td className="px-3 py-2 font-mono-nums text-ink-300">{c.fps}</td>
                <td className="px-3 py-2 font-mono-nums text-ink-300">{c.latencyMs}ms</td>
                <td className="px-3 py-2 font-mono text-ink-400">{c.edgeNodeId}</td>
                <td className="px-3 py-2 text-ink-500">{formatRelative(c.lastSeen, now.getTime())}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-1.5">
                    {c.status === 'ONLINE' ? (
                      <Button size="sm" variant="outline" onClick={() => simulationEngine.emit('CAMERA_OFFLINE', { cameraId: c.id })}>
                        <VideoOff size={12} /> Simulate Offline
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setCameraStatus(c.id, 'ONLINE')}>
                        <Video size={12} /> Restore
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setCameraStatus(c.id, c.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE')}>
                      <Power size={12} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddCameraDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={addCamera} nextIndex={cameras.length + 1} />
    </div>
  )
}

function AddCameraDialog({ open, onClose, onAdd, nextIndex }: { open: boolean; onClose: () => void; onAdd: (c: import('@/types').Camera) => void; nextIndex: number }) {
  const [bopId, setBopId] = useState(BOPS[0].id)
  const bop = BOPS.find((b) => b.id === bopId)!
  return (
    <Dialog open={open} onClose={onClose} title="Add Camera">
      <div className="space-y-3">
        <div>
          <Label>Assign BOP</Label>
          <Select value={bopId} onChange={(e) => setBopId(e.target.value)}>
            {BOPS.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.sector})</option>)}
          </Select>
        </div>
        <p className="text-[11px] text-ink-500">
          New camera will be provisioned as <span className="font-mono text-ink-300">CAM-{(nextIndex).toString().padStart(2, '0')}</span> on RTSP, assigned a new edge node automatically.
        </p>
        <Button
          className="w-full"
          onClick={() => {
            const num = nextIndex.toString().padStart(2, '0')
            onAdd({
              id: `CAM-${num}`,
              name: `${bop.name} — Post ${nextIndex}`,
              bop: bop.name,
              sector: bop.sector,
              x: bop.x + 1.5,
              y: bop.y + 1.5,
              headingDeg: 90,
              status: 'ONLINE',
              protocol: 'RTSP',
              fps: 25,
              latencyMs: 40,
              edgeNodeId: `EDGE-${num}`,
              aiEnabled: true,
              scene: 'open_terrain',
              lastSeen: new Date().toISOString(),
            })
            onClose()
          }}
        >
          Provision Camera
        </Button>
      </div>
    </Dialog>
  )
}
