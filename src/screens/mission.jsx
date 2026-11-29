import { useEffect } from 'react'
import { Lock, NotebookPen } from 'lucide-react'
import { BackLink, pad, SectionTitle } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { missions } from '@/content'
import { href } from '@/lib/router'
import { isPassed, markMissionViewed, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { lessonFor } from '@/screens/missions'

function NumberedList({ items, tone = 'text-highlight' }) {
  return (
    <ol className="border-t">
      {items.map((item, index) => (
        <li key={item} className="flex gap-4 border-b py-4 text-[1.05rem] leading-relaxed">
          <span className={cn('pt-0.5 font-mono text-sm tabular-nums', tone)} aria-hidden="true">{pad(index + 1)}</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  )
}

export function Mission({ id }) {
  const mission = missions.find((m) => m.id === id)
  const unlocked = useStore((s) => Boolean(mission && isPassed(s.lessons[mission.lessonId])))

  useEffect(() => { if (mission) markMissionViewed(mission.id) }, [mission])

  if (!mission) return <p>Mission not found. <a className="text-highlight underline" href={href('missions')}>All missions</a></p>
  const lesson = lessonFor(mission)

  return (
    <article>
      <BackLink to="missions">Missions</BackLink>
      <p className="label-mono text-muted-foreground">{mission.format}</p>
      <h1 tabIndex={-1} className="mt-3 text-[2.6rem] font-semibold outline-none sm:text-5xl">{mission.title}</h1>
      <p className="mt-4 text-[1.1rem] leading-relaxed text-muted-foreground">{mission.goal}</p>

      <dl className="mt-6 grid grid-cols-2 border-y">
        <div className="py-4 pr-4"><dd className="text-2xl font-light tabular-nums">{mission.duration}</dd><dt className="text-sm text-muted-foreground">Time</dt></div>
        <div className="border-l py-4 pl-4"><dd className="text-2xl font-light tabular-nums">{mission.groupSize.replace(' people', '')}</dd><dt className="text-sm text-muted-foreground">People</dt></div>
      </dl>

      {!unlocked && (
        <a href={href(`learn/${lesson.id}`)} className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed p-4 transition-colors hover:bg-accent">
          <Lock className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="text-[0.95rem]">Complete <strong className="font-medium">lesson {lesson.number}: {lesson.title}</strong> to log this mission. You can read the guide now.</span>
        </a>
      )}

      <figure className="mt-10 border-l-2 border-brand pl-5">
        <figcaption className="label-mono text-muted-foreground">Key message</figcaption>
        <blockquote className="mt-3 text-[1.75rem] font-semibold leading-tight tracking-tight sm:text-3xl">“{mission.keyMessage}”</blockquote>
      </figure>

      <SectionTitle count={pad(mission.prepare.length)}>Before you start</SectionTitle>
      <NumberedList items={mission.prepare} tone="text-muted-foreground" />

      <SectionTitle count={pad(mission.steps.length)}>Steps</SectionTitle>
      <NumberedList items={mission.steps} />

      <SectionTitle count={pad(mission.prompts.length)}>Discussion prompts</SectionTitle>
      <ul className="grid gap-2">
        {mission.prompts.map((item) => (
          <li key={item} className="w-fit max-w-[92%] rounded-3xl rounded-bl-md bg-secondary px-4 py-3 text-[1.05rem] leading-relaxed">{item}</li>
        ))}
      </ul>

      <SectionTitle>Call to action</SectionTitle>
      <p className="rounded-3xl bg-brand/12 p-5 text-xl font-semibold leading-snug tracking-tight">{mission.callToAction}</p>

      {mission.safety && (
        <div className="mt-6 border-l-2 border-success pl-5 leading-relaxed">
          <p className="label-mono mb-1.5 text-success">Safeguarding</p>
          <p className="text-[1.05rem]">{mission.safety}</p>
        </div>
      )}

      <div className="no-print fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] z-30 lg:bottom-6 lg:left-[calc(16rem+0.75rem)]">
        <div className="glass mx-auto max-w-2xl rounded-full p-1.5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] lg:max-w-3xl">
          {unlocked
            ? <Button asChild size="lg" className="h-13 w-full"><a href={href(`log/new/${mission.id}`)}><NotebookPen /> Log this activity</a></Button>
            : <Button asChild size="lg" variant="ghost" className="h-13 w-full"><a href={href(`learn/${lesson.id}`)}>Start lesson {lesson.number} to unlock</a></Button>}
        </div>
      </div>
      <div className="h-24" aria-hidden="true" />
    </article>
  )
}
