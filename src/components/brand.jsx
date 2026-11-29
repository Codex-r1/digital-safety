import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ className }) {
  return (
    <span aria-hidden="true" className={cn('relative grid size-8 place-items-center rounded-full bg-foreground text-background', className)}>
      <ShieldCheck className="size-4" strokeWidth={2.25} />
      <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-violet ring-2 ring-background" />
    </span>
  )
}

export function Brand({ className }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="leading-none">
        <span className="block text-[0.95rem] font-semibold tracking-tight">Digital Safety</span>
        <span className="label-mono mt-1 block text-[0.62rem] text-muted-foreground">Ambassador</span>
      </span>
    </span>
  )
}
