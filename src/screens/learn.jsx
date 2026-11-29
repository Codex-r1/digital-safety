import { ArrowRight, Award, Clock, Lock } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { PageHeader } from '@/components/page-header'
import { ProgressRing } from '@/components/progress-ring'
import { Badge } from '@/components/ui/badge'
import { lessons } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { href } from '@/lib/router'
import { isPassed, selectStats, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function LessonStatus({ record }) {
  if (isPassed(record)) return <Badge variant="success">Done · {record.bestScore}/3</Badge>
  if (record) return <Badge variant="highlight">Retry quiz</Badge>
  return <Badge variant="outline" className="text-muted-foreground">Not started</Badge>
}

export function Learn() {
  const state = useStore((s) => s)
  const stats = selectStats(state)

  return (
    <div>
      <PageHeader eyebrow="Learn" title="Five lessons to Ambassador"
        description="Each lesson takes about five minutes and ends with a three-question quiz. Get at least two right to complete it." />

      <div className="mb-5 flex items-center gap-4 rounded-2xl border bg-card p-4">
        <ProgressRing value={stats.passed} max={stats.total} size={58}>
          <span className="font-display text-sm font-bold tabular-nums">{stats.passed}/{stats.total}</span>
        </ProgressRing>
        <div>
          <p className="font-display text-lg font-bold">{stats.isAmbassador ? 'All lessons complete' : `${stats.total - stats.passed} lessons to go`}</p>
          <p className="text-sm text-muted-foreground">Lessons work offline after your first visit.</p>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {lessons.map((lesson) => {
          const record = state.lessons[lesson.id]
          const done = isPassed(record)
          return (
            <li key={lesson.id}>
              <a href={href(`learn/${lesson.id}`)}
                className={cn('group flex h-full gap-4 rounded-2xl border bg-card p-4 transition-colors hover:bg-accent sm:flex-col',
                  done && 'border-violet/25')}>
                <IconTile icon={lessonIcon(lesson.icon)} done={done} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    Lesson {lesson.number} <span aria-hidden="true">·</span> <Clock className="size-3.5" aria-hidden="true" /> {lesson.minutes} min
                  </p>
                  <h2 className="font-display text-lg font-bold leading-snug">{lesson.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{lesson.summary}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <LessonStatus record={record} />
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </div>
              </a>
            </li>
          )
        })}
      </ul>

      <a href={href('ambassador')}
        className={cn('mt-4 flex items-center gap-4 rounded-2xl border p-4 transition-colors',
          stats.isAmbassador ? 'hero-surface border-transparent' : 'border-dashed bg-card/40 hover:bg-accent')}>
        <IconTile icon={stats.isAmbassador ? Award : Lock} active={stats.isAmbassador} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold">Ambassador certificate</p>
          <p className={cn('text-sm', stats.isAmbassador ? 'text-muted-foreground' : 'text-muted-foreground')}>
            {stats.isAmbassador ? 'Unlocked. View and save your certificate.' : 'Unlocks when you complete all five lessons.'}
          </p>
        </div>
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </div>
  )
}
