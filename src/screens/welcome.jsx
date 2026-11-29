import { useState } from 'react'
import { ArrowRight, Lock, NotebookPen, ShieldCheck, Smartphone } from 'lucide-react'
import { BrandMark } from '@/components/brand'
import { IconTile } from '@/components/icon-tile'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { journey, lessons } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { saveProfile } from '@/lib/store'

// Loose constellation of tiles, echoing a "threat map" but in a calm, hopeful palette.
const constellation = [
  { lesson: 0, className: 'left-[4%] top-[18%] -rotate-6' },
  { lesson: 1, className: 'left-[24%] top-[0%] rotate-3' },
  { lesson: 2, className: 'right-[24%] top-[2%] -rotate-3' },
  { lesson: 3, className: 'right-[4%] top-[20%] rotate-6' },
  { lesson: 4, className: 'left-[16%] bottom-[0%] rotate-2' },
]

export function Welcome() {
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 pb-10 pt-safe">
      <div className="flex h-16 items-center justify-between">
        <span className="flex items-center gap-2 font-display font-bold"><BrandMark className="size-8" /> Digital Safety Ambassador</span>
        <ThemeToggle />
      </div>

      <div className="relative mx-auto mt-4 h-52 w-full max-w-sm" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
        {constellation.map(({ lesson, className }) => (
          <div key={lesson} className={`absolute ${className}`}>
            <IconTile icon={lessonIcon(lessons[lesson].icon)} size="md" />
          </div>
        ))}
        <div className="absolute bottom-[4%] right-[14%] rotate-[-4deg]"><IconTile icon={NotebookPen} size="sm" /></div>
        <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2">
          <IconTile icon={ShieldCheck} size="lg" active />
        </div>
      </div>

      <h1 className="mt-6 text-center text-[2.6rem] font-extrabold leading-[0.98] sm:text-5xl">
        Safer online,<br /><span className="text-highlight">together.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-sm text-center text-[1.05rem] leading-relaxed text-muted-foreground">
        Learn practical online safety in five short lessons, then lead missions that help your Guide unit and community stay safe.
      </p>

      <ol className="mt-6 flex flex-wrap justify-center gap-1.5" aria-label="How it works">
        {journey.map((step, index) => (
          <li key={step.id} className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <span className="rounded-full border bg-card px-3 py-1">{step.label}</span>
            {index < journey.length - 1 && <ArrowRight className="size-3.5 opacity-50" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <form
        className="mt-8 grid gap-5 rounded-3xl border bg-card p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          saveProfile({ name, unit })
          window.location.hash = '/home'
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="name">What should we call you?</Label>
          <Input id="name" autoComplete="given-name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="First name or nickname" />
          <p className="text-sm text-muted-foreground">Shown on your ambassador certificate.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="unit">Guide unit or group <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="unit" maxLength={60} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. Nairobi Rangers" />
        </div>
        <ul className="grid gap-2.5 text-sm text-muted-foreground">
          <li className="flex gap-2.5"><Smartphone className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" /> Your progress is saved on this phone and works offline.</li>
          <li className="flex gap-2.5"><Lock className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" /> We never ask for the names, numbers or photos of people you reach.</li>
        </ul>
        <Button type="submit" size="lg" className="w-full">Start learning <ArrowRight /></Button>
      </form>
    </div>
  )
}
