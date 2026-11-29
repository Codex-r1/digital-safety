import { ChevronLeft } from 'lucide-react'
import { href } from '@/lib/router'
import { cn } from '@/lib/utils'

export function BackLink({ to, children }) {
  return (
    <a href={href(to)} className="-ml-2 mb-3 inline-flex h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-muted-foreground hover:text-foreground no-print">
      <ChevronLeft className="size-4" /> {children}
    </a>
  )
}

export function PageHeader({ eyebrow, title, description, className, children }) {
  return (
    <header className={cn('mb-6', className)}>
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-highlight">{eyebrow}</p>}
      <h1 tabIndex={-1} className="text-[2.1rem] font-bold leading-[1.05] outline-none sm:text-5xl">{title}</h1>
      {description && <p className="mt-3 max-w-prose text-[1.02rem] leading-relaxed text-muted-foreground">{description}</p>}
      {children}
    </header>
  )
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 mt-8 flex items-end justify-between gap-3">
      <h2 className="text-lg font-bold">{children}</h2>
      {action}
    </div>
  )
}
