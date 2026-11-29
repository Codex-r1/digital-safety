import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { setTheme, useStore } from '@/lib/store'

export function ThemeToggle({ className }) {
  const theme = useStore((s) => s.theme)
  const next = theme === 'light' ? 'dark' : 'light'
  return (
    <Button variant="ghost" size="icon" className={className} onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`}>
      {theme === 'light' ? <Moon /> : <Sun />}
    </Button>
  )
}
