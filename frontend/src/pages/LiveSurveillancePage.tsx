import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { CameraTile } from '@/components/surveillance/CameraTile'
import { useCameraStore } from '@/store/cameraStore'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Input'
import { SECTORS } from '@/data/geo'

export default function LiveSurveillancePage() {
  const cameras = useCameraStore((s) => s.cameras)
  const [sector, setSector] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [query, setQuery] = useState('')

  const filtered = useMemo(
    () =>
      cameras.filter((c) => {
        if (sector !== 'ALL' && c.sector !== sector) return false
        if (status !== 'ALL' && c.status !== status) return false
        if (query && !`${c.id} ${c.bop} ${c.name}`.toLowerCase().includes(query.toLowerCase())) return false
        return true
      }),
    [cameras, sector, status, query],
  )

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-2 text-sm font-bold uppercase tracking-widest text-ink-200">Live Surveillance — Camera Wall</h1>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-500" />
          <Input placeholder="Search camera / BOP" className="w-52 pl-7" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select value={sector} onChange={(e) => setSector(e.target.value)} className="w-44">
          <option value="ALL">All Sectors</option>
          {SECTORS.map((s) => (
            <option key={s.id} value={s.id}>{s.id}</option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-36">
          <option value="ALL">All Status</option>
          <option value="ONLINE">Online</option>
          <option value="OFFLINE">Offline</option>
        </Select>
        <span className="ml-auto text-[11px] text-ink-500">{filtered.length} of {cameras.length} cameras</span>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
        {filtered.map((cam) => (
          <CameraTile key={cam.id} camera={cam} className="aspect-video" />
        ))}
      </div>
    </div>
  )
}
