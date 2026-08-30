import { cn } from '@/utils/cn'

export function Separator({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  return <div className={cn(vertical ? 'w-px self-stretch bg-line-800' : 'h-px w-full bg-line-800', className)} />
}
