import { ArrowRight, Award, Check, Compass, LifeBuoy, NotebookPen, Plus } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { SectionTitle } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { journey, lessons, missions, supportContacts } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { href } from '@/lib/router'
import { isPassed, nextLesson, selectStats, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function useNextStep() {
  const state = useStore((s) => s)
  const stats = selectStats(state)
  const lesson = nextLesson(state)
  if (lesson) {
    const started = Object.keys(state.lessons).length > 0
    return {
      eyebrow: `Lesson ${lesson.number} of ${stats.total}`,
      title: lesson.title,
      body: lesson.summary,
      action: started ? 'Continue learning' : 'Start first lesson',
      to: `learn/${lesson.id}`,
      icon: lessonIcon(lesson.icon),
    }
  }
  const unlogged = missions.find((m) => !state.logs.some((log) => log.missionId === m.id))
  if (!stats.activities) {
    return {
      eyebrow: 'You are an Ambassador',
      title: 'Lead your first mission',
      body: 'Pick a mission guide, run a short activity with your group, then log your reach.',
      action: 'Choose a mission', to: 'missions', icon: Compass,
    }
  }
  return {
    eyebrow: 'Keep the momentum',
    title: unlogged ? unlogged.title : 'Run another mission',
    body: unlogged ? unlogged.goal : 'Every conversation helps. Repeat a favourite mission with a new group.',
    action: 'Open mission', to: unlogged ? `missions/${unlogged.id}` : 'missions', icon: Compass,
  }
}

function journeyProgress(state, stats) {
  return {
    learn: stats.isAmbassador,
    plan: state.viewedMissions.length > 0,
    advocate: stats.activities > 0,
    document: stats.activities > 0,
    improve: stats.recommendations > 0,
  }
}

export function Home() {
  const state = useStore((s) => s)
  const stats = selectStats(state)
  const next = useNextStep()
  const done = journeyProgress(state, stats)
  const currentIndex = journey.findIndex((step) => !done[step.id])

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Habari,</p>
          <h1 tabIndex={-1} className="text-3xl font-extrabold outline-none sm:text-4xl">{state.profile.name}</h1>
        </div>
        {stats.isAmbassador
          ? <Badge variant="highlight" className="py-1"><Award /> Ambassador</Badge>
          : <Badge variant="outline" className="py-1 text-muted-foreground">In training</Badge>}
      </div>

      {/* Next step */}
      <section className="hero-surface relative overflow-hidden rounded-3xl p-5 sm:p-7" aria-label="Next step">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[oklch(0.86_0.14_80)]">{next.eyebrow}</p>
            <h2 className="mt-2 text-[1.75rem] font-bold leading-[1.08] sm:text-3xl">{next.title}</h2>
          </div>
          <IconTile icon={next.icon} active className="border-white/15 from-white/15 to-white/5 text-[oklch(0.86_0.14_80)]" />
        </div>
        <p className="mt-3 max-w-md leading-relaxed text-white/75">{next.body}</p>
        {!stats.isAmbassador && (
          <div className="mt-5 flex items-center gap-3">
            <Progress value={(stats.passed / stats.total) * 100} className="bg-white/12" />
            <span className="shrink-0 text-sm font-semibold tabular-nums text-white/80">{stats.passed}/{stats.total}</span>
          </div>
        )}
        <Button asChild size="lg" className="mt-5 w-full sm:w-auto">
          <a href={href(next.to)}>{next.action} <ArrowRight /></a>
        </Button>
      </section>

      {/* Journey */}
      <SectionTitle>Your ambassador journey</SectionTitle>
      <ol className="grid grid-cols-5 gap-1 rounded-2xl border bg-card p-3 sm:p-4">
        {journey.map((step, index) => {
          const isDone = done[step.id]
          const isCurrent = index === currentIndex
          return (
            <li key={step.id} className="relative flex flex-col items-center gap-2 text-center">
              {index > 0 && (
                <span aria-hidden="true" className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2',
                  done[journey[index - 1].id] ? 'bg-success/60' : 'bg-border')} />
              )}
              <span className={cn('relative grid size-8 place-items-center rounded-full border-2 bg-card text-xs font-bold',
                isDone && 'border-success bg-success text-background',
                isCurrent && 'border-primary text-highlight shadow-[0_0_0_4px_var(--glow)]',
                !isDone && !isCurrent && 'text-muted-foreground')}>
                {isDone ? <Check className="size-4" strokeWidth={3} /> : index + 1}
              </span>
              <span className={cn('text-[0.72rem] font-semibold sm:text-sm', isCurrent ? 'text-foreground' : 'text-muted-foreground')}>
                {step.label}
                <span className="sr-only">{isDone ? ' (done)' : isCurrent ? ' (current step)' : ''}</span>
              </span>
            </li>
          )
        })}
      </ol>

      {/* Stats */}
      <SectionTitle>Your impact</SectionTitle>
      <dl className="grid grid-cols-3 gap-3">
        {[
          ['Lessons', `${stats.passed}/${stats.total}`],
          ['Missions', stats.activities],
          ['People reached', stats.reach],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-card p-4">
            <dd className="font-display text-3xl font-bold tabular-nums">{value}</dd>
            <dt className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">{label}</dt>
          </div>
        ))}
      </dl>

      {/* Quick actions */}
      <SectionTitle>Quick actions</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <a href={href('log/new')} className="group flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-colors hover:bg-accent">
          <IconTile icon={Plus} size="sm" />
          <span><strong className="block font-display">Log an activity</strong><span className="text-sm text-muted-foreground">Record your reach</span></span>
        </a>
        <a href={href('ambassador')} className="group flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-colors hover:bg-accent">
          <IconTile icon={Award} size="sm" active={stats.isAmbassador} />
          <span><strong className="block font-display">Certificate</strong><span className="text-sm text-muted-foreground">{stats.isAmbassador ? 'View and save' : `${stats.total - stats.passed} lessons to go`}</span></span>
        </a>
      </div>

      {/* Lesson tiles strip */}
      <SectionTitle action={<a className="text-sm font-semibold text-highlight" href={href('learn')}>All lessons</a>}>Topics</SectionTitle>
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
        {lessons.map((lesson) => (
          <a key={lesson.id} href={href(`learn/${lesson.id}`)} className="flex w-28 shrink-0 flex-col items-center gap-2 rounded-2xl p-2 text-center hover:bg-accent">
            <IconTile icon={lessonIcon(lesson.icon)} done={isPassed(state.lessons[lesson.id])} />
            <span className="text-xs font-semibold leading-tight">{lesson.topic}</span>
          </a>
        ))}
      </div>

      {/* Support */}
      <SectionTitle>Need support?</SectionTitle>
      <div className="rounded-2xl border bg-card p-2">
        {supportContacts.map((contact) => {
          const Wrapper = contact.href ? 'a' : 'div'
          return (
            <Wrapper key={contact.label} {...(contact.href ? { href: contact.href } : {})}
              className={cn('flex items-center gap-3 rounded-xl p-3', contact.href && 'hover:bg-accent')}>
              <LifeBuoy className="size-5 shrink-0 text-highlight" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <strong className="block text-sm">{contact.label}</strong>
                <span className="text-sm text-muted-foreground">{contact.detail}</span>
              </span>
              <span className={cn('font-display font-bold', contact.value.length > 5 ? 'text-sm' : 'text-lg')}>{contact.value}</span>
            </Wrapper>
          )
        })}
      </div>
      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
        <NotebookPen className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        This app is for learning and advocacy. It is not a reporting service, so please don&apos;t record personal incidents here.
      </p>
    </div>
  )
}
