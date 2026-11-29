import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const sizes = {
  sm: 'size-11 rounded-xl [&>svg]:size-5',
  md: 'size-14 rounded-2xl [&>svg]:size-6',
  lg: 'size-20 rounded-3xl [&>svg]:size-9',
}

/** A square icon tile. `active` makes it glow; `done` adds a small check mark. */
export function IconTile({ icon: Icon, active = false, done = false, size = 'md', className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative grid shrink-0 place-items-center border bg-linear-to-b from-secondary to-card text-foreground/85 transition-shadow',
        sizes[size],
        (active || done) && 'tile-glow border-primary/60 from-primary/20 to-primary/5 text-highlight',
        className,
      )}
    >
      <Icon strokeWidth={1.75} />
      {done && (
        <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-success text-background ring-2 ring-background">
          <Check className="size-3" strokeWidth={3.5} />
        </span>
      )}
    </div>
  )
}
