import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ className }) {
  return (
    <span aria-hidden="true" className={cn('grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_4px_20px_-6px_var(--glow)]', className)}>
      <ShieldCheck className="size-5" strokeWidth={2.25} />
    </span>
  )
}

export function Brand({ className }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="font-display text-[0.95rem] font-bold leading-[1.05] tracking-tight">
        Digital Safety<br />
        <span className="text-highlight">Ambassador</span>
      </span>
    </span>
  )
}
