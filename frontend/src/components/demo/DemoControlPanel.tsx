import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, Pause, Zap, ChevronUp, ChevronDown, ScanFace, CarFront, Fence, VideoOff, Sparkles } from 'lucide-react'
import { useSimulationStore } from '@/store/simulationStore'
import { simulationEngine } from '@/services/simulationEngine'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export function DemoControlPanel() {
  const running = useSimulationStore((s) => s.running)
  const tickCount = useSimulationStore((s) => s.tickCount)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function runScenario() {
    setBusy(true)
    const id = await simulationEngine.runFullIncidentScenario()
    setBusy(false)
    if (id) navigate(`/incidents/${id}`)
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 w-[min(820px,calc(100vw-2rem))]">
      <div className="glass-panel rounded-lg border border-line-700 shadow-2xl">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-2 text-[10.5px] font-bold uppercase tracking-widest text-ink-400"
        >
          <span className="flex items-center gap-2">
            <Sparkles size={13} className="text-brand-cyan" /> Demo Simulation Control
            <span className="rounded bg-base-800 px-1.5 py-0.5 font-mono-nums text-[10px] normal-case text-ink-500">{tickCount} events</span>
          </span>
          {open ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>

        {open && (
          <div className="flex flex-wrap items-center gap-2 border-t border-line-800 px-4 py-3">
            <Button
              variant={running ? 'warning' : 'success'}
              size="sm"
              onClick={() => simulationEngine.toggle()}
              className={cn(running && 'animate-pulse-live')}
            >
              {running ? <Pause size={13} /> : <Play size={13} />}
              {running ? 'Pause Simulation' : 'Start Simulation'}
            </Button>

            <div className="mx-1 h-5 w-px bg-line-700" />

            <Button variant="outline" size="sm" onClick={() => simulationEngine.emit('FENCE_BREACH', { cameraId: 'CAM-07' })}>
              <Fence size={13} /> Trigger Fence Breach
            </Button>
            <Button variant="outline" size="sm" onClick={() => simulationEngine.emit('WATCHLIST_PLATE_MATCH')}>
              <CarFront size={13} /> Trigger ANPR Match
            </Button>
            <Button variant="outline" size="sm" onClick={() => simulationEngine.emit('WATCHLIST_FACE_MATCH')}>
              <ScanFace size={13} /> Trigger Face Match
            </Button>
            <Button variant="outline" size="sm" onClick={() => simulationEngine.emit('CAMERA_OFFLINE')}>
              <VideoOff size={13} /> Trigger Camera Offline
            </Button>

            <div className="mx-1 h-5 w-px bg-line-700" />

            <Button variant="primary" size="sm" onClick={runScenario} disabled={busy}>
              <Zap size={13} /> {busy ? 'Running Scenario…' : 'Run Full Incident Scenario'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
