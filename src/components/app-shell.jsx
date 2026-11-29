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

const sectionFor = (section) => (section === 'ambassador' ? 'learn' : section)

export function AppShell({ section, immersive, children }) {
  const active = sectionFor(section)
  const stats = useStore(selectStats)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>

      <aside className="no-print sticky top-0 hidden h-dvh flex-col gap-10 border-r px-5 py-6 lg:flex">
        <a href={href('home')} className="rounded-full"><Brand /></a>
        <nav aria-label="Main" className="grid gap-0.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <a key={id} href={href(id)} aria-current={active === id ? 'page' : undefined}
              className={cn(
                'flex h-11 items-center gap-3 rounded-full px-4 font-medium text-muted-foreground transition-colors hover:text-foreground',
                active === id && 'bg-foreground/[0.07] text-foreground',
              )}>
              <Icon className="size-[1.15rem]" strokeWidth={1.75} /> {label}
              {active === id && <span className="ml-auto size-1.5 rounded-full bg-violet" aria-hidden="true" />}
            </a>
          ))}
        </nav>
        <div className="mt-auto grid gap-5">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">{stats.isAmbassador ? 'Ambassador' : 'Lessons'}</span>
              <span className="font-mono text-sm tabular-nums">{String(stats.passed).padStart(2, '0')}/{String(stats.total).padStart(2, '0')}</span>
            </div>
            <Progress className="mt-2 h-1" value={(stats.passed / stats.total) * 100} />
          </div>
          <ThemeToggle />
        </div>
      </aside>

      <div className="min-w-0">
        {!immersive && (
          <header className="no-print pt-safe sticky top-0 z-30 bg-background/75 backdrop-blur-xl lg:hidden">
            <div className="flex h-16 items-center justify-between px-5">
              <a href={href('home')} className="rounded-full"><Brand /></a>
              <ThemeToggle />
            </div>
          </header>
        )}
        <main id="main" tabIndex={-1}
          className={cn('mx-auto w-full max-w-2xl px-5 pt-4 outline-none lg:max-w-3xl lg:px-12 lg:pt-12', immersive ? 'pb-32' : 'pb-36 lg:pb-16')}>
          {children}
        </main>
      </div>

      {!immersive && (
        <nav aria-label="Main"
          className="no-print fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full bg-tabbar p-1.5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] ring-1 ring-border backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-5">
            {tabs.map(({ id, label, icon: Icon }) => {
              const current = active === id
              return (
                <a key={id} href={href(id)} aria-current={current ? 'page' : undefined}
                  className={cn('flex h-14 flex-col items-center justify-center gap-1 rounded-full text-[0.68rem] font-medium transition-colors',
                    current ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>
                  <Icon className="size-5" strokeWidth={current ? 2 : 1.75} aria-hidden="true" />
                  {label}
                </a>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}
