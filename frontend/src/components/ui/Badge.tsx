import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const badgeVariants = cva('inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider', {
  variants: {
    variant: {
      critical: 'border-status-critical/40 bg-status-critical/15 text-red-400',
      high: 'border-status-high/40 bg-status-high/15 text-orange-400',
      medium: 'border-status-medium/40 bg-status-medium/15 text-amber-400',
      low: 'border-status-low/40 bg-status-low/15 text-blue-400',
      secure: 'border-status-secure/40 bg-status-secure/15 text-green-400',
      offline: 'border-status-offline/40 bg-status-offline/15 text-slate-400',
      neutral: 'border-line-600 bg-base-800 text-ink-300',
      brand: 'border-brand-teal/40 bg-brand-teal/15 text-brand-cyan',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export function priorityToVariant(priority: string): BadgeProps['variant'] {
  switch (priority) {
    case 'CRITICAL':
      return 'critical'
    case 'HIGH':
      return 'high'
    case 'MEDIUM':
      return 'medium'
    case 'LOW':
      return 'low'
    default:
      return 'neutral'
  }
}

export function statusToVariant(status: string): BadgeProps['variant'] {
  switch (status) {
    case 'RESOLVED':
      return 'secure'
    case 'VERIFIED':
      return 'brand'
    case 'FALSE_POSITIVE':
      return 'offline'
    case 'ESCALATED':
      return 'critical'
    case 'QRT_DISPATCHED':
      return 'medium'
    default:
      return 'neutral'
  }
}
