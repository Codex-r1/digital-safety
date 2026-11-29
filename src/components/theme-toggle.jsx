import { Moon, Sun } from 'lucide-react'
import { setTheme, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Pill switch between dark and light. */
export function ThemeToggle({ className }) {
  const theme = useStore((s) => s.theme)
  const light = theme === 'light'
  return (
    <button type="button" onClick={() => setTheme(light ? 'dark' : 'light')}
      aria-label={`Switch to ${light ? 'dark' : 'light'} theme`}
      className={cn('glass relative flex h-9 w-[4.5rem] items-center rounded-full p-1', className)}>
      <span className={cn('absolute top-1 size-7 rounded-full bg-foreground transition-transform duration-300', light ? 'translate-x-[2.25rem]' : 'translate-x-0')} />
      <Moon className={cn('relative z-10 ml-1.5 size-4 transition-colors', light ? 'text-muted-foreground' : 'text-background')} aria-hidden="true" />
      <Sun className={cn('relative z-10 ml-auto mr-1.5 size-4 transition-colors', light ? 'text-background' : 'text-muted-foreground')} aria-hidden="true" />
    </button>
  )
}
