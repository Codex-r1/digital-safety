import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Award, CircleCheck, CircleX, Clock, Compass, Eye, Lightbulb, ListChecks,
  MessagesSquare, RotateCcw, TriangleAlert, X,
} from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { ProgressRing } from '@/components/progress-ring'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { lessons, missions, PASS_MARK } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { go, href } from '@/lib/router'
import { recordQuiz } from '@/lib/store'
import { cn } from '@/lib/utils'

const kinds = {
  idea: { label: 'Key idea', icon: Lightbulb, tone: 'text-highlight bg-primary/12 border-primary/25' },
  flags: { label: 'Warning signs', icon: TriangleAlert, tone: 'text-destructive bg-destructive/10 border-destructive/25' },
  do: { label: 'What to do', icon: ListChecks, tone: 'text-success bg-success/10 border-success/25' },
  story: { label: 'Think it through', icon: MessagesSquare, tone: 'text-foreground bg-secondary border-border' },
}

function Chip({ kind }) {
  const { label, icon: Icon, tone } = kinds[kind]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.1em]', tone)}>
      <Icon className="size-3.5" aria-hidden="true" /> {label}
    </span>
  )
}

function LearningCard({ card }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div>
      <Chip kind={card.kind} />
      <h2 className="mt-4 text-[1.9rem] font-bold leading-[1.1] sm:text-4xl">{card.title}</h2>
      {card.body && (
        <p className={cn('mt-4 text-lg leading-relaxed', card.kind === 'story' && 'rounded-2xl border-l-4 border-primary bg-card p-4')}>
          {card.body}
        </p>
      )}
      {card.points && (
        <ul className="mt-5 grid gap-2.5">
          {card.points.map((point, index) => (
            <li key={point} className="flex gap-3 rounded-2xl border bg-card p-3.5 leading-relaxed">
              {card.kind === 'flags'
                ? <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                : <span className="grid size-6 shrink-0 place-items-center rounded-full bg-success/15 text-xs font-bold text-success" aria-hidden="true">{index + 1}</span>}
              <span>{point}</span>
            </li>
          ))}
        </ul>
      )}
      {card.reveal && (
        revealed
          ? <div className="mt-4 rounded-2xl border border-success/30 bg-success/10 p-4 leading-relaxed" role="status">
              <p className="mb-1 flex items-center gap-2 font-bold text-success"><CircleCheck className="size-4" aria-hidden="true" /> A good response</p>
              {card.reveal}
            </div>
          : <Button variant="secondary" className="mt-4" onClick={() => setRevealed(true)}><Eye /> Show a good response</Button>
      )}
    </div>
  )
}

function Question({ item, index, total, selected, checked, onSelect }) {
  const correct = selected === item.answer
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-highlight">Question {index + 1} of {total}</p>
      <h2 id={`q-${index}`} className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">{item.question}</h2>
      <RadioGroup aria-labelledby={`q-${index}`} className="mt-5" value={selected === null ? '' : String(selected)}
        onValueChange={(value) => onSelect(Number(value))} disabled={checked}>
        {item.choices.map((choice, choiceIndex) => {
          const isAnswer = checked && choiceIndex === item.answer
          const isWrongPick = checked && choiceIndex === selected && !correct
          return (
            <RadioGroupItem key={choice} value={String(choiceIndex)}
              className={cn(
                'group flex min-h-15 w-full items-center gap-3 rounded-2xl border-2 bg-card p-3.5 text-left text-[1.02rem] font-semibold transition-colors',
                'hover:bg-accent focus-visible:outline-2 data-[state=checked]:border-primary data-[state=checked]:bg-primary/10 disabled:cursor-default',
                isAnswer && 'border-success bg-success/12 data-[state=checked]:border-success data-[state=checked]:bg-success/12',
                isWrongPick && 'border-destructive bg-destructive/10 data-[state=checked]:border-destructive data-[state=checked]:bg-destructive/10',
                checked && !isAnswer && !isWrongPick && 'opacity-60',
              )}>
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold',
                'group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary group-data-[state=checked]:text-primary-foreground',
                isAnswer && 'border-success bg-success text-background group-data-[state=checked]:border-success group-data-[state=checked]:bg-success group-data-[state=checked]:text-background',
                isWrongPick && 'border-destructive bg-destructive text-white group-data-[state=checked]:border-destructive group-data-[state=checked]:bg-destructive group-data-[state=checked]:text-white')}>
                {isAnswer ? <CircleCheck className="size-4" /> : isWrongPick ? <CircleX className="size-4" /> : String.fromCharCode(65 + choiceIndex)}
              </span>
              <span>{choice}</span>
            </RadioGroupItem>
          )
        })}
      </RadioGroup>
      <div role="status" aria-live="polite">
        {checked && (
          <div className={cn('mt-4 rounded-2xl border p-4 leading-relaxed animate-in fade-in-0 slide-in-from-bottom-2',
            correct ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10')}>
            <p className={cn('mb-1 flex items-center gap-2 font-bold', correct ? 'text-success' : 'text-destructive')}>
              {correct ? <><CircleCheck className="size-4" aria-hidden="true" /> Correct</> : <><CircleX className="size-4" aria-hidden="true" /> Not quite</>}
            </p>
            {item.explain}
          </div>
        )}
      </div>
    </div>
  )
}

function Result({ lesson, score, outcome, onRetry }) {
  const passed = score >= PASS_MARK
  const next = lessons.find((l) => l.number === lesson.number + 1)
  const mission = missions.find((m) => m.lessonId === lesson.id)
  return (
    <div className="flex flex-col items-center pt-4 text-center">
      <ProgressRing value={score} max={3} size={132} stroke={10} tone={passed ? 'var(--success)' : 'var(--primary)'}>
        <span className="font-display text-4xl font-extrabold tabular-nums">{score}/3</span>
      </ProgressRing>
      <h2 tabIndex={-1} className="mt-6 text-3xl font-extrabold outline-none sm:text-4xl">
        {outcome?.becameAmbassador ? 'You are an Ambassador!' : passed ? 'Lesson complete' : 'Almost there'}
      </h2>
      <p className="mt-3 max-w-sm text-lg leading-relaxed text-muted-foreground">
        {outcome?.becameAmbassador
          ? 'You have completed all five lessons. Your certificate is ready and every mission is unlocked.'
          : passed
            ? `Nice work. The "${mission?.title}" mission is now unlocked.`
            : `You need ${PASS_MARK} correct answers. Review the cards and try the quiz again.`}
      </p>
      <div className="mt-8 grid w-full max-w-sm gap-3">
        {outcome?.becameAmbassador && <Button asChild size="lg"><a href={href('ambassador')}><Award /> View your certificate</a></Button>}
        {!passed && <Button size="lg" onClick={onRetry}><RotateCcw /> Try again</Button>}
        {passed && !outcome?.becameAmbassador && next && <Button asChild size="lg"><a href={href(`learn/${next.id}`)}>Next: {next.title} <ArrowRight /></a></Button>}
        {passed && mission && <Button asChild size="lg" variant="secondary"><a href={href(`missions/${mission.id}`)}><Compass /> Open the mission</a></Button>}
        <Button asChild variant="ghost"><a href={href('learn')}>Back to lessons</a></Button>
      </div>
    </div>
  )
}

export function Lesson({ id }) {
  const lesson = lessons.find((l) => l.id === id)
  const steps = useMemo(() => lesson ? [
    { type: 'intro' },
    ...lesson.cards.map((card) => ({ type: 'card', card })),
    ...lesson.quiz.map((item, index) => ({ type: 'quiz', item, index })),
    { type: 'result' },
  ] : [], [lesson])
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [checked, setChecked] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const topRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    topRef.current?.focus({ preventScroll: true })
  }, [step])

  if (!lesson) return <p>Lesson not found. <a className="text-highlight underline" href={href('learn')}>Back to lessons</a></p>

  const current = steps[step]
  const score = answers.filter((answer, index) => answer === lesson.quiz[index].answer).length
  const progress = steps.length - 1
  const selected = current.type === 'quiz' ? answers[current.index] ?? null : null

  function next() {
    if (current.type === 'quiz' && !checked) { setChecked(true); return }
    setChecked(false)
    if (current.type === 'quiz' && current.index === lesson.quiz.length - 1) {
      const finalScore = answers.filter((answer, index) => answer === lesson.quiz[index].answer).length
      setOutcome(recordQuiz(lesson.id, finalScore))
    }
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }

  function retry() {
    setAnswers([]); setChecked(false); setOutcome(null)
    setStep(steps.findIndex((s) => s.type === 'quiz'))
  }

  const Icon = lessonIcon(lesson.icon)

  return (
    <div>
      <div className="no-print sticky top-0 z-30 -mx-4 mb-6 flex items-center gap-3 bg-background/85 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl lg:-mx-10 lg:px-10">
        <Button variant="ghost" size="icon" className="-ml-2" onClick={() => go('learn')} aria-label="Close lesson"><X /></Button>
        <div className="flex flex-1 gap-1" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={progress} aria-valuenow={step}>
          {steps.slice(1).map((s, index) => (
            <span key={index} className={cn('h-1.5 flex-1 rounded-full transition-colors',
              index < step ? (s.type === 'quiz' ? 'bg-success' : 'bg-primary') : 'bg-muted')} />
          ))}
        </div>
        <span className="w-10 text-right text-xs font-semibold tabular-nums text-muted-foreground">{step}/{progress}</span>
      </div>

      <div ref={topRef} tabIndex={-1} className="outline-none" key={step}>
        <div className="animate-in fade-in-0 slide-in-from-right-4 duration-300">
          {current.type === 'intro' && (
            <div className="pt-4">
              <IconTile icon={Icon} size="lg" active />
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-highlight">Lesson {lesson.number} · {lesson.topic}</p>
              <h1 className="mt-2 text-[2.4rem] font-extrabold leading-[1.02] sm:text-5xl">{lesson.title}</h1>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lesson.summary}</p>
              <div className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
                <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5"><Clock className="size-4" aria-hidden="true" /> {lesson.minutes} min</span>
                <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5"><ListChecks className="size-4" aria-hidden="true" /> {lesson.cards.length} cards + 3 questions</span>
              </div>
            </div>
          )}
          {current.type === 'card' && <LearningCard card={current.card} />}
          {current.type === 'quiz' && (
            <Question item={current.item} index={current.index} total={lesson.quiz.length}
              selected={selected} checked={checked}
              onSelect={(value) => setAnswers((a) => { const copy = [...a]; copy[current.index] = value; return copy })} />
          )}
          {current.type === 'result' && <Result lesson={lesson} score={score} outcome={outcome} onRetry={retry} />}
        </div>
      </div>

      {current.type !== 'result' && (
        <div className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-tabbar backdrop-blur-xl lg:left-[17rem]">
          <div className="mx-auto flex max-w-2xl gap-3 px-4 py-3 lg:max-w-3xl lg:px-10">
            {step > 0 && current.type !== 'quiz' && (
              <Button variant="outline" size="icon" className="size-13" onClick={() => setStep((s) => s - 1)} aria-label="Previous card"><ArrowLeft /></Button>
            )}
            <Button size="lg" className="flex-1" onClick={next} disabled={current.type === 'quiz' && selected === null}>
              {current.type === 'intro' && <>Start lesson <ArrowRight /></>}
              {current.type === 'card' && (steps[step + 1].type === 'quiz' ? <>Start the quiz <ArrowRight /></> : <>Next <ArrowRight /></>)}
              {current.type === 'quiz' && (checked ? (current.index === lesson.quiz.length - 1 ? 'See results' : 'Next question') : 'Check answer')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
