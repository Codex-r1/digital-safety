import { Compass, Lock, Printer, ShieldCheck } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { BackLink, PageHeader } from '@/components/page-header'
import { ProgressRing } from '@/components/progress-ring'
import { Button } from '@/components/ui/button'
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
        <PageHeader eyebrow="Recognition" title="Your certificate is waiting"
          description="Complete all five lessons to be recognised as a Digital Safety Ambassador and unlock every mission." />
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed bg-card/50 p-8 text-center">
          <ProgressRing value={stats.passed} max={stats.total} size={120} stroke={9}>
            <Lock className="size-8 text-muted-foreground" aria-hidden="true" />
          </ProgressRing>
          <p className="font-display text-xl font-bold">{stats.passed} of {stats.total} lessons complete</p>
          <Button asChild size="lg"><a href={href('learn')}>Continue learning</a></Button>
        </div>
      </div>
    )
  }

  const date = new Date(state.ambassadorAt ?? Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      <div className="no-print"><BackLink to="learn">Lessons</BackLink></div>
      <PageHeader eyebrow="Recognition" title="Congratulations, Ambassador" className="no-print"
        description="Save or print your certificate, then use your skills to lead a mission." />

      <article className="relative overflow-hidden rounded-3xl border-2 border-primary/40 bg-card p-2 shadow-[0_20px_60px_-25px_var(--glow)] print:border-black print:shadow-none" aria-label="Ambassador certificate">
        <div className="relative rounded-[1.25rem] border border-dashed border-primary/50 px-5 py-10 text-center sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-radial-[at_50%_0%] from-primary/20 to-transparent to-70%" />
          <div className="relative mx-auto w-fit"><IconTile icon={ShieldCheck} size="lg" active /></div>
          <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Certificate of recognition</p>
          <p className="relative mt-5 text-muted-foreground">This recognises</p>
          <p className="relative mt-1 font-display text-4xl font-extrabold sm:text-5xl">{state.profile.name}</p>
          {state.profile.unit && <p className="relative mt-1 font-semibold text-muted-foreground">{state.profile.unit}</p>}
          <p className="relative mx-auto mt-5 max-w-sm leading-relaxed">
            for completing the five Digital Safety learning modules and becoming a
          </p>
          <p className="relative mt-2 font-display text-2xl font-bold text-highlight sm:text-3xl">Digital Safety Ambassador</p>
          <div className="relative mx-auto mt-8 grid max-w-xs grid-cols-2 gap-4 border-t pt-5 text-sm">
            <div><p className="text-muted-foreground">Awarded</p><p className="font-semibold">{date}</p></div>
            <div><p className="text-muted-foreground">Certificate ID</p><p className="font-mono font-semibold">{certificateId(state.profile, state.ambassadorAt)}</p></div>
          </div>
        </div>
      </article>

      <div className="no-print mt-6 grid gap-3 sm:grid-cols-2">
        <Button size="lg" variant="secondary" onClick={() => window.print()}><Printer /> Save or print</Button>
        <Button asChild size="lg"><a href={href('missions')}><Compass /> Choose a mission</a></Button>
      </div>
    </div>
  )
}
