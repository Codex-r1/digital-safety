import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { DotField } from '@/components/dot-field'
import { journey, missions, supportContacts } from '@/content'
import { href } from '@/lib/router'
import { nextLesson, selectStats, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const pad = (n) => String(n).padStart(2, '0')

const journeyDetail = {
  learn: 'Pass the five lessons',
  plan: 'Open a mission guide',
  advocate: 'Lead an activity with your group',
  document: 'Log your reach',
  improve: 'Share a recommendation',
}

function useNextStep(state, stats) {
  const lesson = nextLesson(state)
  if (lesson) {
    return {
      label: `Up next · Lesson ${pad(lesson.number)} / ${pad(stats.total)}`,
      title: lesson.title,
      body: lesson.summary,
      to: `learn/${lesson.id}`,
      action: Object.keys(state.lessons).length ? 'Continue' : 'Start',
    }
  }
  const unlogged = missions.find((m) => !state.logs.some((log) => log.missionId === m.id))
  return {
    label: stats.activities ? 'Keep going · Mission' : 'You are an Ambassador',
    title: stats.activities ? (unlogged?.title ?? 'Run another mission') : 'Lead your first mission',
    body: stats.activities ? (unlogged?.goal ?? 'Repeat a favourite mission with a new group.') : 'Pick a guide, run a short activity, then log your reach.',
    to: unlogged ? `missions/${unlogged.id}` : 'missions',
    action: 'Open',
  }
}

export function Home() {
  const state = useStore((s) => s)
  const stats = selectStats(state)
  const next = useNextStep(state, stats)
  const done = {
    learn: stats.isAmbassador,
    plan: state.viewedMissions.length > 0,
    advocate: stats.activities > 0,
    document: stats.activities > 0,
    improve: stats.recommendations > 0,
  }
  const currentIndex = journey.findIndex((step) => !done[step.id])
  const completed = journey.filter((step) => done[step.id]).length

  return (
    <div>
      <div className="flex items-end justify-between gap-4 pt-2">
        <div>
          <p className="text-muted-foreground">Habari,</p>
          <h1 tabIndex={-1} className="text-[2.6rem] font-semibold outline-none sm:text-5xl">{state.profile.name}</h1>
        </div>
        <span className={cn('label-mono mb-2 rounded-full px-3 py-1.5', stats.isAmbassador ? 'bg-spark/15 text-foreground' : 'glass text-muted-foreground')}>
          {stats.isAmbassador ? '★ Ambassador' : 'In training'}
        </span>
      </div>

      {/* Next step: the one visual moment on this screen */}
      <a href={href(next.to)} aria-label={`${next.action}: ${next.title}`}
        className="group relative mt-6 block h-[22rem] overflow-hidden rounded-[1.75rem] border bg-card sm:h-96">
        <DotField theme={state.theme} shieldX={0.72} shieldY={0.36} shieldScale={0.56} wave={0.62} gap={7} />
        <span className="label-mono absolute left-5 top-5 text-muted-foreground">{next.label}</span>
        <div className="glass absolute inset-x-3 bottom-3 flex items-center gap-4 rounded-[1.25rem] p-4 pl-5">
          <div className="min-w-0 flex-1">
            <p className="text-xl font-semibold leading-snug tracking-tight">{next.title}</p>
            <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-muted-foreground">{next.body}</p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="size-5" aria-hidden="true" />
          </span>
        </div>
      </a>

      {/* Impact */}
      <dl className="mt-8 grid grid-cols-3 border-y">
        {[
          [`${stats.passed}/${stats.total}`, 'Lessons'],
          [stats.activities, 'Missions'],
          [stats.reach, 'People reached'],
        ].map(([value, label], index) => (
          <div key={label} className={cn('py-5', index ? 'border-l pl-4' : 'pr-4')}>
            <dd className="text-[2.4rem] font-light leading-none tracking-tight tabular-nums">{value}</dd>
            <dt className="mt-2 text-sm text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>

      {/* Journey */}
      <section className="mt-10" aria-labelledby="journey">
        <div className="flex items-baseline justify-between">
          <h2 id="journey" className="text-2xl font-semibold">Your journey</h2>
          <span className="font-mono text-sm tabular-nums text-muted-foreground">{pad(completed)}/{pad(journey.length)}</span>
        </div>
        <ol className="mt-3">
          {journey.map((step, index) => {
            const isDone = done[step.id]
            const isCurrent = index === currentIndex
            return (
              <li key={step.id} className="flex items-center gap-4 border-b py-4 last:border-b-0">
                <span className={cn('font-mono text-sm tabular-nums', isCurrent ? 'text-highlight' : 'text-muted-foreground')}>{pad(index + 1)}</span>
                <div className="min-w-0 flex-1">
                  <p className={cn('font-medium', !isDone && !isCurrent && 'text-muted-foreground')}>{step.label}</p>
                  <p className="text-sm text-muted-foreground">{journeyDetail[step.id]}</p>
                </div>
                {isDone
                  ? <span className="grid size-7 place-items-center rounded-full bg-success/15 text-success"><Check className="size-4" strokeWidth={2.5} /><span className="sr-only">Done</span></span>
                  : isCurrent
                    ? <span className="flex items-center gap-2 text-sm font-medium text-highlight"><span className="size-2 animate-pulse rounded-full bg-violet" aria-hidden="true" />Now</span>
                    : <span className="text-sm text-muted-foreground" aria-hidden="true">—</span>}
              </li>
            )
          })}
        </ol>
      </section>

      {/* Support */}
      <section className="mt-10" aria-labelledby="support">
        <h2 id="support" className="text-2xl font-semibold">Need support?</h2>
        <div className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card">
          {supportContacts.map((contact) => {
            const Row = contact.href ? 'a' : 'div'
            return (
              <Row key={contact.label} {...(contact.href ? { href: contact.href } : {})}
                className={cn('flex items-center gap-4 px-4 py-3.5', contact.href && 'transition-colors hover:bg-accent')}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{contact.label}</p>
                  <p className="text-sm text-muted-foreground">{contact.detail}</p>
                </div>
                <span className="font-mono text-[0.95rem] tabular-nums">{contact.value}</span>
                {contact.href && <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />}
              </Row>
            )
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This app is for learning and advocacy, not for reporting incidents. Please don&apos;t record personal stories here.
        </p>
      </section>
    </div>
  )
}
