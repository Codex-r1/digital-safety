import { ArrowRight, Check, Lock, RotateCcw } from 'lucide-react'
import { DotField } from '@/components/dot-field'
import { pad, PageHeader } from '@/components/page-header'
import { Progress } from '@/components/ui/progress'
import { lessons } from '@/content'
import { href } from '@/lib/router'
import { isPassed, selectStats, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function Status({ record }) {
  if (isPassed(record)) {
    return (
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="font-mono tabular-nums">{record.bestScore}/3</span>
        <span className="grid size-7 place-items-center rounded-full bg-success/15 text-success"><Check className="size-4" strokeWidth={2.5} /></span>
        <span className="sr-only">Completed</span>
      </span>
    )
  }
  if (record) return <span className="flex items-center gap-1.5 text-sm font-medium text-highlight"><RotateCcw className="size-3.5" aria-hidden="true" /> Retry</span>
  return <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
}

export function Learn() {
  const state = useStore((s) => s)
  const stats = selectStats(state)
  const left = stats.total - stats.passed

  return (
    <div>
      <PageHeader title="Learn"
        description="Five short lessons, each with a three-question quiz. Get two or more right to complete a lesson." />

      <div className="flex items-end justify-between gap-4">
        <p className="text-[2.4rem] font-light leading-none tracking-tight tabular-nums">
          {pad(stats.passed)}<span className="text-muted-foreground">/{pad(stats.total)}</span>
        </p>
        <p className="pb-1 text-sm text-muted-foreground">{stats.isAmbassador ? 'All lessons complete' : 'lessons complete'}</p>
      </div>
      <Progress className="mt-4 h-1" value={(stats.passed / stats.total) * 100} aria-label="Lessons complete" />

      <ol className="mt-6">
        {lessons.map((lesson) => {
          const record = state.lessons[lesson.id]
          const done = isPassed(record)
          return (
            <li key={lesson.id} className="border-b last:border-b-0">
              <a href={href(`learn/${lesson.id}`)} className="group -mx-2 flex items-start gap-4 rounded-2xl px-2 py-5 transition-colors hover:bg-accent/60">
                <span className={cn('pt-0.5 font-mono text-sm tabular-nums', done ? 'text-muted-foreground' : 'text-highlight')}>{pad(lesson.number)}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-medium leading-snug tracking-tight">{lesson.title}</h2>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{lesson.summary}</p>
                  <p className="label-mono mt-2 text-muted-foreground">{lesson.topic} · {lesson.minutes} min</p>
                </div>
                <div className="pt-0.5"><Status record={record} /></div>
              </a>
            </li>
          )
        })}
      </ol>

      <a href={href('ambassador')} className="group relative mt-8 block h-60 overflow-hidden rounded-[1.75rem] border bg-card">
        <div className={cn('absolute inset-0', !stats.isAmbassador && 'opacity-35 grayscale')}>
          <DotField theme={state.theme} shieldX={0.76} shieldY={0.4} shieldScale={0.62} wave={0.72} gap={7} />
        </div>
        <span className="label-mono absolute left-5 top-5 text-muted-foreground">Recognition</span>
        <div className="glass absolute inset-x-3 bottom-3 flex items-center gap-4 rounded-[1.25rem] p-4 pl-5">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold tracking-tight">Ambassador certificate</p>
            <p className="text-[0.95rem] text-muted-foreground">
              {stats.isAmbassador ? 'Unlocked. View and save it.' : `Complete ${left} more ${left === 1 ? 'lesson' : 'lessons'} to unlock.`}
            </p>
          </div>
          <span className={cn('grid size-12 shrink-0 place-items-center rounded-full', stats.isAmbassador ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {stats.isAmbassador ? <ArrowRight className="size-5" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
          </span>
        </div>
      </a>
    </div>
  )
}
