import { BookOpen, Compass, House, NotebookPen, UserRound } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'
import { Progress } from '@/components/ui/progress'
import { href } from '@/lib/router'
import { selectStats, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export const tabs = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'missions', label: 'Missions', icon: Compass },
  { id: 'log', label: 'Log', icon: NotebookPen },
  { id: 'me', label: 'Me', icon: UserRound },
]

function sectionFor(section) {
  return section === 'ambassador' ? 'learn' : section
}

export function AppShell({ section, immersive, children }) {
  const active = sectionFor(section)
  const stats = useStore(selectStats)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}
        className="sr-only z-50 rounded-lg bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>

      <aside className="no-print sticky top-0 hidden h-dvh flex-col gap-8 border-r bg-card/50 p-5 backdrop-blur lg:flex">
        <a href={href('home')} className="rounded-xl"><Brand /></a>
        <nav aria-label="Main" className="grid gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <a key={id} href={href(id)} aria-current={active === id ? 'page' : undefined}
              className={cn(
                'flex h-11 items-center gap-3 rounded-xl px-3 font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                active === id && 'bg-primary/12 text-highlight hover:bg-primary/15 hover:text-highlight',
              )}>
              <Icon className="size-5" strokeWidth={active === id ? 2.25 : 1.75} /> {label}
            </a>
          ))}
        </nav>
        <div className="mt-auto grid gap-4">
          <div className="rounded-2xl border bg-background/40 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {stats.isAmbassador ? 'Ambassador' : 'Training'}
            </p>
            <p className="mt-1 font-display text-lg font-bold">{stats.passed} of {stats.total} lessons</p>
            <Progress className="mt-3" value={(stats.passed / stats.total) * 100} />
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            Theme <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {!immersive && (
          <header className="no-print pt-safe sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl lg:hidden">
            <div className="flex h-15 items-center justify-between px-4">
              <a href={href('home')} className="rounded-xl"><Brand /></a>
              <ThemeToggle />
            </div>
          </header>
        )}
        <main id="main" tabIndex={-1}
          className={cn('mx-auto w-full max-w-2xl px-4 pt-6 outline-none lg:max-w-3xl lg:px-10 lg:pt-12', immersive ? 'pb-32' : 'pb-32 lg:pb-16')}>
          {children}
        </main>
      </div>

      {!immersive && (
        <nav aria-label="Main" className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 border-t bg-tabbar backdrop-blur-xl lg:hidden">
          <div className="mx-auto grid max-w-lg grid-cols-5">
            {tabs.map(({ id, label, icon: Icon }) => {
              const current = active === id
              return (
                <a key={id} href={href(id)} aria-current={current ? 'page' : undefined}
                  className="flex flex-col items-center gap-1 pb-2 pt-2.5 text-[0.7rem] font-semibold">
                  <span className={cn('grid h-8 w-14 place-items-center rounded-full transition-colors',
                    current ? 'bg-primary/18 text-highlight' : 'text-muted-foreground')}>
                    <Icon className="size-[1.3rem]" strokeWidth={current ? 2.25 : 1.75} />
                  </span>
                  <span className={current ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
                </a>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}
