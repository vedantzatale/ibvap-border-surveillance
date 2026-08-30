import { useState } from 'react'
import { Trash2, Save, RotateCcw, Eye, EyeOff } from 'lucide-react'
import { CommandMap } from '@/components/map/CommandMap'
import { useFenceStore } from '@/store/fenceStore'
import { useCameraStore } from '@/store/cameraStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Label, Select } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import type { AlertPriority, FenceType } from '@/types'

export default function GisFencePage() {
  const cameras = useCameraStore((s) => s.cameras)
  const { fences, addFence, removeFence, toggleActive } = useFenceStore()

  const [points, setPoints] = useState<{ x: number; y: number }[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState<FenceType>('Virtual Fence')
  const [cameraId, setCameraId] = useState(cameras[0]?.id ?? '')
  const [ruleHuman, setRuleHuman] = useState<AlertPriority>('CRITICAL')
  const [ruleVehicle, setRuleVehicle] = useState<AlertPriority>('HIGH')
  const [showAll, setShowAll] = useState(true)

  const selectedCamera = cameras.find((c) => c.id === cameraId)

  function handleSave() {
    if (points.length < 3 || !name.trim() || !selectedCamera) return
    addFence({
      id: `fence-${Date.now()}`,
      name: name.trim(),
      type,
      cameraId: selectedCamera.id,
      sector: selectedCamera.sector,
      points,
      ruleHuman,
      ruleVehicle,
      createdAt: new Date().toISOString(),
      active: true,
    })
    setPoints([])
    setName('')
  }

  return (
    <div className="grid h-full grid-cols-1 gap-3 p-3 lg:grid-cols-[1fr_340px]">
      <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-line-800 bg-base-900">
        <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-md border border-line-800 bg-base-900/85 px-2.5 py-1.5 text-[10.5px] uppercase tracking-widest text-ink-400 backdrop-blur">
          Click the map to add polygon vertices for a new virtual fence
        </div>
        <button
          onClick={() => setShowAll((v) => !v)}
          className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-md border border-line-800 bg-base-900/85 px-2.5 py-1.5 text-[10.5px] text-ink-400 backdrop-blur hover:text-ink-100"
        >
          {showAll ? <Eye size={12} /> : <EyeOff size={12} />} {showAll ? 'Showing all zones' : 'Zones hidden'}
        </button>
        <CommandMap
          cameras={cameras}
          fences={showAll ? fences : []}
          selectedCameraId={cameraId}
          onCameraClick={(c) => setCameraId(c.id)}
          onMapClick={(p) => setPoints((prev) => [...prev, p])}
          drawingPoints={points}
        />
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto">
        <Card>
          <CardHeader><CardTitle>New Virtual Fence</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Zone Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Restricted Zone - Sector 07" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onChange={(e) => setType(e.target.value as FenceType)}>
                <option>Virtual Fence</option>
                <option>Restricted Zone</option>
                <option>Patrol Corridor</option>
              </Select>
            </div>
            <div>
              <Label>Camera</Label>
              <Select value={cameraId} onChange={(e) => setCameraId(e.target.value)}>
                {cameras.map((c) => (
                  <option key={c.id} value={c.id}>{c.id} — {c.bop}</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Human crossing</Label>
                <Select value={ruleHuman} onChange={(e) => setRuleHuman(e.target.value as AlertPriority)}>
                  <option>CRITICAL</option><option>HIGH</option><option>MEDIUM</option><option>LOW</option>
                </Select>
              </div>
              <div>
                <Label>Vehicle crossing</Label>
                <Select value={ruleVehicle} onChange={(e) => setRuleVehicle(e.target.value as AlertPriority)}>
                  <option>CRITICAL</option><option>HIGH</option><option>MEDIUM</option><option>LOW</option>
                </Select>
              </div>
            </div>
            <div className="text-[11px] text-ink-500">Vertices placed: <span className="font-mono-nums text-ink-200">{points.length}</span> (min 3)</div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPoints([])}><RotateCcw size={12} /> Reset</Button>
              <Button size="sm" className="flex-1" onClick={handleSave} disabled={points.length < 3 || !name.trim()}>
                <Save size={12} /> Save Zone
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Existing Zones ({fences.length})</CardTitle></CardHeader>
          <CardContent className="max-h-80 space-y-2 overflow-y-auto">
            {fences.map((f) => (
              <div key={f.id} className="rounded-md border border-line-800 bg-base-900 p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[12.5px] font-semibold text-ink-100">{f.name}</div>
                    <div className="mt-0.5 text-[10.5px] text-ink-500">{f.type} · {f.cameraId} · {f.sector}</div>
                  </div>
                  <Badge variant={f.active ? 'secure' : 'offline'}>{f.active ? 'ACTIVE' : 'DISABLED'}</Badge>
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10.5px]">
                  <Badge variant="critical">Human → {f.ruleHuman}</Badge>
                  <Badge variant="high">Vehicle → {f.ruleVehicle}</Badge>
                </div>
                <div className="mt-2 flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1 normal-case" onClick={() => toggleActive(f.id)}>
                    {f.active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeFence(f.id)}>
                    <Trash2 size={12} className="text-status-critical" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
