export function nowIso(): string {
  return new Date().toISOString()
}

export function formatClock(date = new Date()): string {
  return date.toLocaleTimeString('en-IN', { hour12: false })
}

export function formatDate(date = new Date()): string {
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })
}

export function formatTimeOnly(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', { hour12: false })
}

export function formatRelative(iso: string, nowMs = Date.now()): string {
  const diffMs = nowMs - new Date(iso).getTime()
  const s = Math.max(0, Math.floor(diffMs / 1000))
  if (s < 5) return 'just now'
  if (s < 60) return `${s} seconds ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`
  const d = Math.floor(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

export function formatEta(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${pad(m)}:${pad(r)}`
}

function pad(n: number): string {
  return n.toString().padStart(2, '0')
}
