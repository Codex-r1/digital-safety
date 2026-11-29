import { ArrowRight, Check, Clock, Lock, Users } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { lessons, missions } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { href } from '@/lib/router'
import { isPassed, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export const lessonFor = (mission) => lessons.find((l) => l.id === mission.lessonId)

export function Missions() {
  const state = useStore((s) => s)

  return (
    <div>
      <PageHeader eyebrow="Advocate" title="Missions"
        description="Short, ready-to-run activities for your Guide unit, school or community. Each one has key messages, discussion prompts and a call to action." />

      <ul className="grid gap-3">
        {missions.map((mission) => {
          const lesson = lessonFor(mission)
          const unlocked = isPassed(state.lessons[mission.lessonId])
          const count = state.logs.filter((log) => log.missionId === mission.id).length
          return (
            <li key={mission.id}>
              <a href={href(`missions/${mission.id}`)}
                className={cn('group flex items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:bg-accent',
                  !unlocked && 'bg-card/50')}>
                <IconTile icon={unlocked ? lessonIcon(lesson.icon) : Lock} active={count > 0} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold leading-snug">{mission.title}</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <span>{mission.format}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" />{mission.duration}</span>
                    <span className="flex items-center gap-1"><Users className="size-3.5" aria-hidden="true" />{mission.groupSize}</span>
                  </p>
                  <div className="mt-2">
                    {count > 0
                      ? <Badge variant="success"><Check /> Logged {count === 1 ? 'once' : `${count} times`}</Badge>
                      : unlocked
                        ? <Badge variant="highlight">Ready to lead</Badge>
                        : <Badge variant="outline" className="text-muted-foreground">Pass lesson {lesson.number} to log</Badge>}
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
