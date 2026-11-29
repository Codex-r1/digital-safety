import { Compass, Printer } from 'lucide-react'
import { DotField } from '@/components/dot-field'
import { BackLink, pad, PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { href } from '@/lib/router'
import { selectStats, useStore } from '@/lib/store'

function certificateId(profile, ambassadorAt) {
  let hash = 0
  for (const char of `${profile.name}|${profile.createdAt}|${ambassadorAt}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `DSA-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`
}

export function Ambassador() {
  const state = useStore((s) => s)
  const stats = selectStats(state)

  if (!stats.isAmbassador) {
    return (
      <div>
        <BackLink to="learn">Lessons</BackLink>
        <PageHeader title="Your certificate is waiting"
          description="Complete all five lessons to be recognised as a Digital Safety Ambassador and unlock every mission." />
        <div className="relative h-64 overflow-hidden rounded-[1.75rem] border bg-card">
          <div className="absolute inset-0 opacity-35 grayscale"><DotField theme={state.theme} shieldScale={0.66} shieldY={0.42} wave={0.78} /></div>
        </div>
        <div className="mt-6 flex items-baseline justify-between">
          <span className="text-[2.4rem] font-light leading-none tabular-nums">{pad(stats.passed)}<span className="text-muted-foreground">/{pad(stats.total)}</span></span>
          <span className="text-sm text-muted-foreground">lessons complete</span>
        </div>
        <Progress className="mt-4 h-1" value={(stats.passed / stats.total) * 100} aria-label="Lessons complete" />
        <Button asChild size="lg" className="mt-8 w-full"><a href={href('learn')}>Continue learning</a></Button>
      </div>
    )
  }

  const date = new Date(state.ambassadorAt ?? Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      <BackLink to="learn">Lessons</BackLink>
      <PageHeader title="Congratulations" className="no-print"
        description="You’re now a Digital Safety Ambassador. Save or print your certificate, then lead your first mission." />

      <article aria-label="Ambassador certificate" className="overflow-hidden rounded-[1.75rem] border bg-card print:border-black">
        <div className="relative h-56 border-b">
          <DotField theme={state.theme} shieldScale={0.7} shieldY={0.46} wave={0.84} gap={6} />
          <span className="label-mono absolute left-5 top-5 text-muted-foreground">Certificate of recognition</span>
        </div>
        <div className="px-6 pb-7 pt-8 sm:px-10">
          <p className="text-muted-foreground">This recognises</p>
          <p className="mt-1 text-[2.9rem] font-semibold leading-none tracking-tight sm:text-6xl">{state.profile.name}</p>
          {state.profile.unit && <p className="mt-2 text-muted-foreground">{state.profile.unit}</p>}
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed">
            for completing the five Digital Safety learning modules and becoming a <span className="font-semibold text-highlight">Digital Safety Ambassador</span>.
          </p>
          <dl className="mt-8 grid grid-cols-2 border-t">
            <div className="pt-4"><dt className="label-mono text-muted-foreground">Awarded</dt><dd className="mt-1">{date}</dd></div>
            <div className="border-l pl-4 pt-4"><dt className="label-mono text-muted-foreground">Certificate ID</dt><dd className="mt-1 font-mono">{certificateId(state.profile, state.ambassadorAt)}</dd></div>
          </dl>
          <p className="label-mono mt-8 text-muted-foreground">KGGA · Digital Safety pilot</p>
        </div>
      </article>

      <div className="no-print mt-6 grid gap-3 sm:grid-cols-2">
        <Button size="lg" variant="outline" onClick={() => window.print()}><Printer /> Save or print</Button>
        <Button asChild size="lg"><a href={href('missions')}><Compass /> Choose a mission</a></Button>
      </div>
    </div>
  )
}
