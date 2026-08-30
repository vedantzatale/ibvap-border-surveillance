import { useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts'
import { Eye, Users, CarFront, Fence, ScanFace, ShieldCheck, Timer, Activity } from 'lucide-react'
import { useAlertStore } from '@/store/alertStore'
import { useIncidentStore } from '@/store/incidentStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { CHART_COLORS, PIE_PRIORITY_COLORS, tooltipStyle } from '@/components/charts/theme'
import { SECTORS } from '@/data/geo'

export default function AnalyticsPage() {
  const alerts = useAlertStore((s) => s.alerts)
  const incidents = useIncidentStore((s) => s.incidents)

  const byHour = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: `${h.toString().padStart(2, '0')}:00`, alerts: 0 }))
    alerts.forEach((a) => {
      const h = new Date(a.createdAt).getHours()
      buckets[h].alerts += 1
    })
    return buckets.filter((_, i) => i >= 5) // demo day starts ~06:00
  }, [alerts])

  const byType = useMemo(() => {
    const map = new Map<string, number>()
    alerts.forEach((a) => map.set(a.title, (map.get(a.title) ?? 0) + 1))
    return Array.from(map, ([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count)
  }, [alerts])

  const bySeverity = useMemo(() => {
    const order = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
    return order.map((p) => ({ name: p, value: alerts.filter((a) => a.priority === p).length }))
  }, [alerts])

  const bySector = useMemo(
    () => SECTORS.map((s) => ({ sector: s.id, incidents: incidents.filter((i) => i.sector === s.id).length })),
    [incidents],
  )

  const cameraActivity = useMemo(() => {
    const map = new Map<string, number>()
    alerts.forEach((a) => map.set(a.cameraId, (map.get(a.cameraId) ?? 0) + 1))
    return Array.from(map, ([camera, count]) => ({ camera, count })).sort((a, b) => b.count - a.count).slice(0, 8)
  }, [alerts])

  const confidenceTrend = useMemo(() => {
    const sorted = [...alerts].sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
    const bucketSize = Math.max(1, Math.floor(sorted.length / 16))
    const points: { i: number; confidence: number }[] = []
    for (let i = 0; i < sorted.length; i += bucketSize) {
      const chunk = sorted.slice(i, i + bucketSize)
      const avg = chunk.reduce((s, a) => s + a.confidence, 0) / chunk.length
      points.push({ i: points.length, confidence: Math.round(avg * 100) })
    }
    return points
  }, [alerts])

  const total = alerts.length
  const human = alerts.filter((a) => a.objectType === 'Human').length
  const vehicle = alerts.filter((a) => a.objectType === 'Vehicle').length
  const fenceBreaches = alerts.filter((a) => a.fenceCrossing === 'CONFIRMED').length
  const anprMatches = alerts.filter((a) => a.event.plateMatchConfidence && a.watchlistMatch).length
  const frsMatches = alerts.filter((a) => a.event.faceMatchStatus !== 'NONE').length
  const falsePositives = incidents.filter((i) => i.status === 'FALSE_POSITIVE').length
  const fpRate = total ? Math.round((falsePositives / total) * 100) : 0

  const resolved = incidents.filter((i) => i.resolvedAt && i.qrt?.dispatchedAt)
  const avgResponseSec = resolved.length
    ? Math.round(resolved.reduce((s, i) => s + (new Date(i.resolvedAt!).getTime() - new Date(i.qrt!.dispatchedAt).getTime()) / 1000, 0) / resolved.length)
    : 0

  return (
    <div className="space-y-3 p-4">
      <h1 className="text-sm font-bold uppercase tracking-widest text-ink-200">Analytics — Threat Intelligence Overview</h1>

      <div className="flex flex-wrap divide-x divide-line-800 rounded-lg border border-line-800 bg-base-850">
        <StatCard label="Total Detections" value={total} icon={Eye} />
        <StatCard label="Human Detections" value={human} icon={Users} />
        <StatCard label="Vehicle Detections" value={vehicle} icon={CarFront} />
        <StatCard label="Fence Breaches" value={fenceBreaches} icon={Fence} tone="critical" />
        <StatCard label="ANPR Matches" value={anprMatches} icon={CarFront} tone="medium" />
        <StatCard label="FRS Matches" value={frsMatches} icon={ScanFace} tone="medium" />
        <StatCard label="Avg Response Time" value={`${Math.floor(avgResponseSec / 60)}m ${avgResponseSec % 60}s`} icon={Timer} tone="secure" />
        <StatCard label="System Uptime" value="99.2%" icon={Activity} tone="secure" />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Alerts by Hour</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer>
              <BarChart data={byHour}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="hour" tick={{ fontSize: 9, fill: CHART_COLORS.axis }} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: CHART_COLORS.axis }} width={24} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="alerts" fill={CHART_COLORS.teal} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Severity Distribution</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={bySeverity} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={2} isAnimationActive={false}>
                  {bySeverity.map((_, i) => (
                    <Cell key={i} fill={PIE_PRIORITY_COLORS[i]} />
                  ))}
                </Pie>
                <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{ fontSize: 11, color: '#8b98b3' }} />
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Alerts by Type</CardTitle></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer>
              <BarChart data={byType} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 9, fill: CHART_COLORS.axis }} />
                <YAxis dataKey="type" type="category" width={130} tick={{ fontSize: 9.5, fill: CHART_COLORS.axis }} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill={CHART_COLORS.cyan} radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Incidents by Sector</CardTitle></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer>
              <BarChart data={bySector}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="sector" tick={{ fontSize: 9.5, fill: CHART_COLORS.axis }} />
                <YAxis tick={{ fontSize: 9, fill: CHART_COLORS.axis }} width={24} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="incidents" fill={CHART_COLORS.high} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Camera Activity (Top 8)</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer>
              <BarChart data={cameraActivity}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="camera" tick={{ fontSize: 9, fill: CHART_COLORS.axis }} />
                <YAxis tick={{ fontSize: 9, fill: CHART_COLORS.axis }} width={24} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill={CHART_COLORS.medium} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Detection Confidence Trend</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer>
              <LineChart data={confidenceTrend}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="i" tick={{ fontSize: 9, fill: CHART_COLORS.axis }} hide />
                <YAxis domain={[50, 100]} tick={{ fontSize: 9, fill: CHART_COLORS.axis }} width={28} />
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Confidence']} />
                <Line type="monotone" dataKey="confidence" stroke={CHART_COLORS.secure} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MiniGauge label="False Positive Rate" value={fpRate} icon={ShieldCheck} good={fpRate < 15} />
        <MiniGauge label="Verification Rate" value={total ? Math.round(((total - falsePositives) / total) * 100) : 0} icon={ShieldCheck} good />
        <MiniGauge label="QRT Response SLA" value={avgResponseSec ? Math.max(0, 100 - Math.round(avgResponseSec / 12)) : 88} icon={Timer} good />
      </div>
    </div>
  )
}

function MiniGauge({ label, value, icon: Icon, good }: { label: string; value: number; icon: typeof ShieldCheck; good: boolean }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0">
          <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#1c2536" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15.5" fill="none"
              stroke={good ? '#22c55e' : '#ef4444'}
              strokeWidth="3"
              strokeDasharray={`${(value / 100) * 97.4} 97.4`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-mono-nums text-sm font-bold text-ink-100">{value}%</div>
        </div>
        <div>
          <Icon size={14} className="mb-1 text-ink-500" />
          <div className="text-[11px] uppercase tracking-widest text-ink-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}
