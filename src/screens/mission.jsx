import { useEffect } from 'react'
import { CircleDashed, Clock, Flag, LifeBuoy, Lock, MessagesSquare, NotebookPen, Target, Users } from 'lucide-react'
import { BackLink } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { missions } from '@/content'
import { href } from '@/lib/router'
import { isPassed, markMissionViewed, useStore } from '@/lib/store'
import { lessonFor } from '@/screens/missions'

function Section({ icon: Icon, title, children }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Icon className="size-5 text-highlight" aria-hidden="true" /> {title}</h2>
      {children}
    </section>
  )
}

export function Mission({ id }) {
  const mission = missions.find((m) => m.id === id)
  const unlocked = useStore((s) => mission && isPassed(s.lessons[mission.lessonId]))

  useEffect(() => { if (mission) markMissionViewed(mission.id) }, [mission])

  if (!mission) return <p>Mission not found. <a className="text-highlight underline" href={href('missions')}>All missions</a></p>
  const lesson = lessonFor(mission)

  return (
    <article>
      <BackLink to="missions">Missions</BackLink>
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-highlight">{mission.format}</p>
      <h1 tabIndex={-1} className="text-[2.3rem] font-extrabold leading-[1.02] outline-none sm:text-5xl">{mission.title}</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5"><Clock className="size-4" aria-hidden="true" /> {mission.duration}</span>
        <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5"><Users className="size-4" aria-hidden="true" /> {mission.groupSize}</span>
      </div>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{mission.goal}</p>

      {!unlocked && (
        <a href={href(`learn/${lesson.id}`)} className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed p-4 hover:bg-accent">
          <Lock className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="text-sm"><strong>Complete lesson {lesson.number}: {lesson.title}</strong> to log this mission. You can read the guide now.</span>
        </a>
      )}

      <figure className="hero-surface mt-6 rounded-3xl p-6">
        <figcaption className="text-xs font-bold uppercase tracking-[0.14em] text-[oklch(0.86_0.14_80)]">Key message</figcaption>
        <blockquote className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">&ldquo;{mission.keyMessage}&rdquo;</blockquote>
      </figure>

      <Section icon={CircleDashed} title="Before you start">
        <ul className="grid gap-2">
          {mission.prepare.map((item) => (
            <li key={item} className="flex gap-3 rounded-2xl border bg-card p-3.5 leading-relaxed">
              <CircleDashed className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={Target} title="Steps">
        <ol className="relative grid gap-0">
          {mission.steps.map((item, index) => (
            <li key={item} className="relative flex gap-4 pb-5 last:pb-0">
              {index < mission.steps.length - 1 && <span aria-hidden="true" className="absolute left-[0.9rem] top-8 bottom-0 w-px bg-border" />}
              <span className="relative grid size-7 shrink-0 place-items-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">{index + 1}</span>
              <p className="pt-0.5 leading-relaxed">{item}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section icon={MessagesSquare} title="Discussion prompts">
        <ul className="grid gap-2">
          {mission.prompts.map((item) => (
            <li key={item} className="rounded-2xl rounded-bl-sm border bg-secondary p-3.5 font-semibold leading-relaxed">{item}</li>
          ))}
        </ul>
      </Section>

      <Section icon={Flag} title="Call to action">
        <p className="rounded-2xl border-2 border-primary/50 bg-primary/8 p-4 font-display text-xl font-bold leading-snug">{mission.callToAction}</p>
      </Section>

      {mission.safety && (
        <div className="mt-6 flex gap-3 rounded-2xl border border-success/30 bg-success/8 p-4 leading-relaxed">
          <LifeBuoy className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
          <p><strong>Safeguarding: </strong>{mission.safety}</p>
        </div>
      )}

      <div className="no-print fixed inset-x-0 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-30 px-4 lg:bottom-6 lg:left-[17rem]">
        <div className="mx-auto max-w-2xl lg:max-w-3xl lg:px-6">
          {unlocked
            ? <Button asChild size="lg" className="w-full shadow-2xl"><a href={href(`log/new/${mission.id}`)}><NotebookPen /> Log this activity</a></Button>
            : <Button asChild size="lg" variant="secondary" className="w-full shadow-2xl"><a href={href(`learn/${lesson.id}`)}>Start lesson {lesson.number} to unlock</a></Button>}
        </div>
      </div>
      <div className="h-20" aria-hidden="true" />
    </article>
  )
}
