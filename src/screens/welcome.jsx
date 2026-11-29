import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { DotField } from '@/components/dot-field'
import { ThemeToggle } from '@/components/theme-toggle'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveProfile, useStore } from '@/lib/store'

const facts = [
  ['05', 'short lessons'],
  ['05', 'group missions'],
  ['~30', 'minutes to learn'],
]

export function Welcome() {
  const theme = useStore((s) => s.theme)
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Visual */}
      <div className="relative h-[52dvh] min-h-80 overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
        <DotField theme={theme} shieldY={0.53} shieldScale={0.56} wave={0.82} />
        <div className="pt-safe absolute inset-x-0 top-0 flex h-16 items-center justify-between px-5 lg:h-20 lg:px-10">
          <Brand />
          <ThemeToggle />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-background to-transparent lg:hidden" />
      </div>

      {/* Copy and form */}
      <div className="relative mx-auto w-full max-w-lg px-5 pb-12 lg:flex lg:max-w-xl lg:flex-col lg:justify-center lg:px-14">
        <h1 className="text-[2.9rem] font-semibold sm:text-6xl">
          Safer online,<br />
          <span className="text-muted-foreground">together.</span>
        </h1>
        <p className="mt-5 max-w-md text-[1.1rem] leading-relaxed text-muted-foreground">
          Learn how to stay safe online in five short lessons. Then lead missions that help your Guide unit and community do the same.
        </p>

        <dl className="mt-8 grid grid-cols-3 border-y py-4">
          {facts.map(([value, label], index) => (
            <div key={label} className={index ? 'border-l pl-4' : ''}>
              <dd className="font-mono text-lg tabular-nums">{value}</dd>
              <dt className="text-sm text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>

        <form className="mt-8 grid gap-5" onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          saveProfile({ name, unit })
          window.location.hash = '/home'
        }}>
          <div className="grid gap-2">
            <Label htmlFor="name" className="font-medium">What should we call you?</Label>
            <Input id="name" autoComplete="given-name" required maxLength={40} value={name}
              onChange={(e) => setName(e.target.value)} placeholder="First name or nickname" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="unit" className="font-medium">Guide unit or group <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="unit" maxLength={60} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. Nairobi Rangers" />
          </div>

          <button type="submit"
            className="group mt-2 flex h-15 w-full items-center justify-between rounded-full bg-primary pl-7 pr-2 text-[1.05rem] font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2">
            Start your journey
            <span className="grid size-11 place-items-center rounded-full bg-violet text-white transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </button>
          <p className="text-center text-sm leading-relaxed text-muted-foreground">
            Your progress stays on this phone. We never ask for details of the people you reach.
          </p>
        </form>
      </div>
    </div>
  )
}
