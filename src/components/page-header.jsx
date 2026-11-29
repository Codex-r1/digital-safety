import { ArrowLeft } from 'lucide-react'
import { href } from '@/lib/router'
import { cn } from '@/lib/utils'

export function BackLink({ to, children }) {
  return (
    <a href={href(to)}
      className="glass no-print mb-5 inline-flex h-9 items-center gap-1.5 rounded-full pl-2.5 pr-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft className="size-4" aria-hidden="true" /> {children}
    </a>
  )
}

export function PageHeader({ meta, title, description, className, children }) {
  return (
    <header className={cn('mb-8 pt-2', className)}>
      {meta && <p className="label-mono mb-3 text-muted-foreground">{meta}</p>}
      <h1 tabIndex={-1} className="text-[2.6rem] font-semibold outline-none sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 max-w-prose text-[1.05rem] leading-relaxed text-muted-foreground">{description}</p>}
      {children}
    </header>
  )
}

export function SectionTitle({ children, count, id }) {
  return (
    <div className="mb-3 mt-10 flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-2xl font-semibold">{children}</h2>
      {count && <span className="font-mono text-sm tabular-nums text-muted-foreground">{count}</span>}
    </div>
  )
}

/** Large, thin numbers separated by hairlines. */
export function StatRow({ items, className }) {
  return (
    <dl className={cn('grid border-y', className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(([value, label], index) => (
        <div key={label} className={cn('py-5', index ? 'border-l pl-4' : 'pr-4')}>
          <dd className="text-[2.4rem] font-light leading-none tracking-tight tabular-nums">{value}</dd>
          <dt className="mt-2 text-sm text-muted-foreground">{label}</dt>
        </div>
      ))}
    </dl>
  )
}

export const pad = (n) => String(n).padStart(2, '0')
