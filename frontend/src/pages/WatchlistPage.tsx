import { useState } from 'react'
import { Plus, Trash2, ScanFace, CarFront } from 'lucide-react'
import { useWatchlistStore } from '@/store/watchlistStore'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Input, Label, Select } from '@/components/ui/Input'
import type { ThreatLevel, VehicleType } from '@/types'

const THREAT_VARIANT: Record<ThreatLevel, 'critical' | 'high' | 'medium' | 'low'> = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
}

export default function WatchlistPage() {
  const { persons, vehicles, addPerson, removePerson, addVehicle, removeVehicle } = useWatchlistStore()
  const [personDialog, setPersonDialog] = useState(false)
  const [vehicleDialog, setVehicleDialog] = useState(false)

  return (
    <div className="p-4">
      <h1 className="mb-3 text-sm font-bold uppercase tracking-widest text-ink-200">FRS / ANPR Watchlist Intelligence</h1>
      <Tabs defaultValue="face">
        <TabsList>
          <TabsTrigger value="face"><ScanFace size={12} className="mr-1 inline" /> Face Watchlist</TabsTrigger>
          <TabsTrigger value="vehicle"><CarFront size={12} className="mr-1 inline" /> Vehicle Watchlist</TabsTrigger>
        </TabsList>

        <TabsContent value="face" className="mt-3">
          <div className="mb-2 flex justify-end">
            <Button size="sm" onClick={() => setPersonDialog(true)}><Plus size={13} /> Add Demo Entry</Button>
          </div>
          <div className="overflow-hidden rounded-lg border border-line-800">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-base-900 text-[10px] uppercase tracking-widest text-ink-500">
                <tr>
                  <th className="px-3 py-2">Photo</th><th className="px-3 py-2">Person ID</th><th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Threat Level</th><th className="px-3 py-2">Added</th><th className="px-3 py-2">Status</th><th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line-800 bg-base-850">
                {persons.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2"><div className="h-8 w-8 rounded-full bg-gradient-to-br from-base-700 to-base-900 border border-line-700" /></td>
                    <td className="px-3 py-2 font-mono text-ink-400">{p.id}</td>
                    <td className="px-3 py-2 font-semibold text-ink-100">{p.name}</td>
                    <td className="px-3 py-2"><Badge variant={THREAT_VARIANT[p.threatLevel]}>{p.threatLevel}</Badge></td>
                    <td className="px-3 py-2 text-ink-500">{p.addedDate}</td>
                    <td className="px-3 py-2"><Badge variant={p.status === 'ACTIVE' ? 'secure' : 'offline'}>{p.status}</Badge></td>
                    <td className="px-3 py-2 text-right"><button onClick={() => removePerson(p.id)}><Trash2 size={13} className="text-ink-600 hover:text-status-critical" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="vehicle" className="mt-3">
          <div className="mb-2 flex justify-end">
            <Button size="sm" onClick={() => setVehicleDialog(true)}><Plus size={13} /> Add Demo Entry</Button>
          </div>
          <div className="overflow-hidden rounded-lg border border-line-800">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-base-900 text-[10px] uppercase tracking-widest text-ink-500">
                <tr>
                  <th className="px-3 py-2">Vehicle ID</th><th className="px-3 py-2">Plate</th><th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Threat Level</th><th className="px-3 py-2">Added</th><th className="px-3 py-2">Status</th><th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line-800 bg-base-850">
                {vehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="px-3 py-2 font-mono text-ink-400">{v.id}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-ink-100">{v.plate}</td>
                    <td className="px-3 py-2 text-ink-300">{v.vehicleType}</td>
                    <td className="px-3 py-2"><Badge variant={THREAT_VARIANT[v.threatLevel]}>{v.threatLevel}</Badge></td>
                    <td className="px-3 py-2 text-ink-500">{v.addedDate}</td>
                    <td className="px-3 py-2"><Badge variant={v.status === 'ACTIVE' ? 'secure' : 'offline'}>{v.status}</Badge></td>
                    <td className="px-3 py-2 text-right"><button onClick={() => removeVehicle(v.id)}><Trash2 size={13} className="text-ink-600 hover:text-status-critical" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      <AddPersonDialog open={personDialog} onClose={() => setPersonDialog(false)} onAdd={addPerson} />
      <AddVehicleDialog open={vehicleDialog} onClose={() => setVehicleDialog(false)} onAdd={addVehicle} />
    </div>
  )
}

function AddPersonDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (p: import('@/types').WatchlistPerson) => void }) {
  const [name, setName] = useState('')
  const [threat, setThreat] = useState<ThreatLevel>('MEDIUM')
  return (
    <Dialog open={open} onClose={onClose} title="Add Demo Watchlist Person">
      <div className="space-y-3">
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Demo Subject 07" /></div>
        <div>
          <Label>Threat Level</Label>
          <Select value={threat} onChange={(e) => setThreat(e.target.value as ThreatLevel)}>
            <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option>
          </Select>
        </div>
        <Button
          className="w-full"
          disabled={!name.trim()}
          onClick={() => {
            onAdd({ id: `PID-0${Math.floor(Math.random() * 90 + 10)}`, name: name.trim(), photoSeed: name, threatLevel: threat, addedDate: new Date().toISOString().slice(0, 10), status: 'ACTIVE', notes: 'Added during demo session.' })
            setName('')
            onClose()
          }}
        >
          Add to Watchlist
        </Button>
      </div>
    </Dialog>
  )
}

function AddVehicleDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (v: import('@/types').WatchlistVehicle) => void }) {
  const [plate, setPlate] = useState('')
  const [vType, setVType] = useState<VehicleType>('Sedan')
  const [threat, setThreat] = useState<ThreatLevel>('MEDIUM')
  return (
    <Dialog open={open} onClose={onClose} title="Add Demo Watchlist Vehicle">
      <div className="space-y-3">
        <div><Label>Plate Number</Label><Input value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="PB-11-AK-4471" /></div>
        <div>
          <Label>Vehicle Type</Label>
          <Select value={vType} onChange={(e) => setVType(e.target.value as VehicleType)}>
            <option>Sedan</option><option>SUV</option><option>Pickup Truck</option><option>Motorcycle</option><option>Tractor</option><option>Heavy Truck</option>
          </Select>
        </div>
        <div>
          <Label>Threat Level</Label>
          <Select value={threat} onChange={(e) => setThreat(e.target.value as ThreatLevel)}>
            <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option>
          </Select>
        </div>
        <Button
          className="w-full"
          disabled={!plate.trim()}
          onClick={() => {
            onAdd({ id: `VEH-0${Math.floor(Math.random() * 90 + 10)}`, plate: plate.trim(), vehicleType: vType, threatLevel: threat, addedDate: new Date().toISOString().slice(0, 10), status: 'ACTIVE', notes: 'Added during demo session.' })
            setPlate('')
            onClose()
          }}
        >
          Add to Watchlist
        </Button>
      </div>
    </Dialog>
  )
}
