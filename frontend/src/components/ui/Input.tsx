import * as React from 'react'
import { cn } from '@/utils/cn'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-md border border-line-700 bg-base-900 px-3 text-sm text-ink-100 placeholder:text-ink-500',
        'focus:outline-none focus:ring-1 focus:ring-brand-teal focus:border-brand-teal',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-md border border-line-700 bg-base-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500',
        'focus:outline-none focus:ring-1 focus:ring-brand-teal focus:border-brand-teal',
        className,
      )}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-ink-400', className)} {...props} />
}

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-9 w-full rounded-md border border-line-700 bg-base-900 px-3 text-sm text-ink-100',
        'focus:outline-none focus:ring-1 focus:ring-brand-teal focus:border-brand-teal',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
)
Select.displayName = 'Select'
