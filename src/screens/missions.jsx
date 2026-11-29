import { ArrowRight, Check, Lock } from 'lucide-react'
import { pad, PageHeader } from '@/components/page-header'
import { lessons, missions } from '@/content'
import { href } from '@/lib/router'
import { isPassed, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export const lessonFor = (mission) => lessons.find((l) => l.id === mission.lessonId)

export function Missions() {
  const state = useStore((s) => s)
  const ready = missions.filter((m) => isPassed(state.lessons[m.lessonId])).length

  return (
    <div>
      <PageHeader title="Missions"
        description="Short, ready-to-run activities for your Guide unit, school or community. Each has a key message, steps, discussion prompts and a call to action." />

      <div className="flex items-baseline justify-between border-b pb-3">
        <span className="text-sm text-muted-foreground">Unlocked</span>
        <span className="font-mono text-sm tabular-nums">{pad(ready)}/{pad(missions.length)}</span>
      </div>

      <ol>
        {missions.map((mission, index) => {
          const lesson = lessonFor(mission)
          const unlocked = isPassed(state.lessons[mission.lessonId])
          const count = state.logs.filter((log) => log.missionId === mission.id).length
          return (
            <li key={mission.id} className="border-b last:border-b-0">
              <a href={href(`missions/${mission.id}`)} className="group -mx-2 flex items-start gap-4 rounded-2xl px-2 py-5 transition-colors hover:bg-accent/60">
                <span className={cn('pt-0.5 font-mono text-sm tabular-nums', unlocked ? 'text-highlight' : 'text-muted-foreground')}>{pad(index + 1)}</span>
                <div className="min-w-0 flex-1">
                  <h2 className={cn('text-lg font-medium leading-snug tracking-tight', !unlocked && 'text-muted-foreground')}>{mission.title}</h2>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{mission.goal}</p>
                  <p className="label-mono mt-2 text-muted-foreground">{mission.format} · {mission.duration} · {mission.groupSize}</p>
                </div>
                <div className="pt-0.5">
                  {count > 0
                    ? <span className="flex items-center gap-2 text-sm text-muted-foreground"><span className="font-mono tabular-nums">×{count}</span><span className="grid size-7 place-items-center rounded-full bg-success/15 text-success"><Check className="size-4" strokeWidth={2.5} /></span><span className="sr-only">Logged</span></span>
                    : unlocked
                      ? <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      : <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground"><Lock className="size-3.5" aria-hidden="true" />L{pad(lesson.number)}<span className="sr-only"> Complete lesson {lesson.number} to log this mission</span></span>}
                </div>
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
