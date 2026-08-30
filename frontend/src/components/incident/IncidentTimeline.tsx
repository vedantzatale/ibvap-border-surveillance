import type { AlertTimelineEntry } from '@/types'

export function IncidentTimeline({ entries }: { entries: AlertTimelineEntry[] }) {
  return (
    <ol className="space-y-0">
      {entries.map((e, i) => (
        <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
          {i < entries.length - 1 && <span className="absolute left-[3px] top-3 h-full w-px bg-line-700" />}
          <span className="relative mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-teal" />
          <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
            <span className="text-[12.5px] text-ink-200">{e.label}</span>
            <span className="shrink-0 font-mono-nums text-[11px] text-ink-500">{e.time}</span>
          </div>
        </li>
      ))}
    </ol>
  )
}
