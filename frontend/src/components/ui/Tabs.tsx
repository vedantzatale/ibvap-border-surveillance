import * as React from 'react'
import { cn } from '@/utils/cn'

interface TabsContextValue {
  value: string
  setValue: (v: string) => void
}
const TabsContext = React.createContext<TabsContextValue | null>(null)

export function Tabs({ value, onValueChange, defaultValue, children, className }: { value?: string; onValueChange?: (v: string) => void; defaultValue?: string; children: React.ReactNode; className?: string }) {
  const [internal, setInternal] = React.useState(defaultValue ?? '')
  const active = value ?? internal
  const setValue = (v: string) => {
    if (onValueChange) onValueChange(v)
    if (value === undefined) setInternal(v)
  }
  return <TabsContext.Provider value={{ value: active, setValue }}><div className={className}>{children}</div></TabsContext.Provider>
}

export function TabsList({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('inline-flex items-center gap-1 rounded-md border border-line-800 bg-base-900 p-1', className)}>{children}</div>
}

export function TabsTrigger({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(TabsContext)!
  const active = ctx.value === value
  return (
    <button
      type="button"
      onClick={() => ctx.setValue(value)}
      className={cn(
        'rounded px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors',
        active ? 'bg-brand-teal text-base-950' : 'text-ink-400 hover:text-ink-100 hover:bg-base-800',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function TabsContent({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(TabsContext)!
  if (ctx.value !== value) return null
  return <div className={className}>{children}</div>
}
