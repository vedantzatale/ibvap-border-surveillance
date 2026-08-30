import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-teal disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        primary: 'bg-brand-teal text-base-950 hover:bg-brand-cyan',
        outline: 'border border-line-600 bg-transparent text-ink-200 hover:bg-base-800 hover:border-line-500',
        ghost: 'text-ink-300 hover:bg-base-800 hover:text-ink-100',
        destructive: 'bg-status-critical text-white hover:bg-red-600',
        success: 'bg-status-secure text-base-950 hover:bg-green-400',
        warning: 'bg-status-medium text-base-950 hover:bg-amber-400',
        subtle: 'bg-base-800 text-ink-200 hover:bg-base-700 border border-line-700',
      },
      size: {
        sm: 'h-7 px-2.5 text-[11px]',
        md: 'h-9 px-4 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(buttonVariants({ variant, size }), 'uppercase', className)} {...props} />
))
Button.displayName = 'Button'
